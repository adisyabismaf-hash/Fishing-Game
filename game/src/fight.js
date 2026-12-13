// The fight between hook and boat. The fish swims in calm spells and sudden runs; reeling during a
// run drives the line's tension up, and leaning the rod against the run's side eases it. Too much
// tension for too long snaps the line (the line's rated weight matters), too little lets the hook
// slip, and a fish reeled all the way to the boat is landed. Hard fights wear the rod and line: a worn
// line holds less, a snapped line must be respooled, a rod strained too long cracks, and a piranha
// can bite through any line that is not wire.

import { BOAT, FIGHT, WATERLINE, VIEW } from './config.js';
import { gearItem } from './gear.js';
import { landCatch } from './ledger.js';
import { addSplash, addRipple } from './particles.js';
import { say, conditionOf, setCondition } from './state.js';
import { play } from './audio.js';

export function startFight(state, fish) {
  const lure = state.lure;
  fish.mode = 'hooked';
  state.phase = 'fighting';
  state.hooked = {
    fish,
    distance: Math.max(80, lure.x - BOAT.x),
    depthY: lure.y,
    tension: 0.35,
    stamina: fish.species.fight.stamina * (0.7 + 0.3 * Math.min(3, fish.kg / Math.max(0.3, fish.species.weight[1] * 0.5))),
    staminaMax: 0,
    surge: 0,
    side: 1,
    calm: 1.2,
    over: 0,
    slack: 0,
    lean: 0,
    reeling: false,
  };
  state.hooked.staminaMax = state.hooked.stamina;
}

/** What the equipped line holds now: its rating, less for wear (a frayed line holds 60%). */
export function lineHolds(state) {
  const line = gearItem('line', state.equipped.line);
  return line.holdKg * (0.6 + 0.4 * conditionOf(state, 'line', line.id));
}

/** How hard this fish pulls on this line: its strength, its weight against the line's rating, and how tired it is. */
export function pullOf(state) {
  const h = state.hooked;
  const fish = h.fish;
  const tired = 0.35 + 0.65 * (h.stamina / h.staminaMax);
  const heavy = 0.55 + 0.75 * Math.min(2.2, fish.kg / lineHolds(state));
  return fish.species.fight.pull * heavy * tired;
}

/**
 * One step of the fight. `input.reel` is the reel button held; `input.lean` is -1 (rod back toward
 * the boat), 0 or 1 (rod out toward the water).
 */
export function updateFight(state, dt, input) {
  const h = state.hooked;
  if (!h) return;
  const fish = h.fish;
  const { rng } = state;
  const rod = gearItem('rod', state.equipped.rod);
  h.reeling = input.reel;
  h.lean += (input.lean - h.lean) * Math.min(1, dt * 6);

  // The fish's mood: calm spells broken by runs to one side.
  if (h.surge > 0) {
    h.surge -= dt;
    if (h.surge <= 0) h.calm = rng.range(1.2, 2.8) * (1.4 - fish.species.fight.runChance);
  } else {
    h.calm -= dt;
    if (h.calm <= 0) {
      h.surge = rng.range(0.9, 2.1);
      h.side = rng.chance(0.55) ? 1 : -1;
      addSplash(state, fish.x, Math.min(fish.y, WATERLINE + 4), 5);
      play('surge', 0.7);
    }
  }
  const running = h.surge > 0;
  const pull = pullOf(state);

  // Tension: reeling adds to it, a run adds much more, leaning against the run takes it off.
  let target = pull * (running ? 0.95 : 0.32);
  if (input.reel) target += FIGHT.reelTension * (running ? 0.9 : 0.55);
  const against = running ? -h.side * h.lean : 0;
  target -= against * FIGHT.steerRelief * pull;
  if (running) target *= 1 - rod.flex * 0.45;
  if (!input.reel && !running) target *= FIGHT.slackDecay;
  h.tension += (target - h.tension) * Math.min(1, dt * 3.2);
  h.tension = Math.max(0, h.tension);

  // Line in and out.
  const fresh = h.stamina / h.staminaMax;
  if (input.reel) h.distance -= FIGHT.reelSpeed * dt * (running ? 0.12 : 1) * (1.15 - 0.55 * fresh);
  if (running) h.distance += fish.species.fight.speed * 0.42 * dt * (input.reel ? 0.35 : 1) * (0.4 + 0.6 * fresh);
  h.distance = Math.min(VIEW.width - BOAT.x - 50, h.distance);

  // Tiring: the fish wears down faster while it runs against a tight line.
  h.stamina = Math.max(0, h.stamina - dt * (0.18 + h.tension * 0.62) * (running ? 1.3 : 1));

  // Where the fish is drawn: out along the line, rising toward the surface as it comes in.
  const reach = Math.max(0, Math.min(1, (h.distance - 40) / 500));
  const wantX = BOAT.x + 70 + h.distance + (running ? h.side * 26 : 0);
  const wantY = WATERLINE + 26 + (h.depthY - WATERLINE - 26) * reach + (running ? 24 : 0) + Math.sin(state.time * 5) * 4;
  fish.x += (wantX - fish.x) * Math.min(1, dt * 5);
  fish.y += (wantY - fish.y) * Math.min(1, dt * 4);
  // Dragged by the jaw it faces the boat; on a run it turns the way it bolts.
  fish.facing = running ? h.side : -1;
  fish.phase += dt * (running ? 14 : 6);
  if (state.lure) {
    state.lure.x = fish.x + fish.facing * fish.species.look.size * 0.6;
    state.lure.y = fish.y + 2;
  }
  if (running && rng.chance(dt * 4) && fish.y < WATERLINE + 60) addRipple(state, fish.x, 0.7);

  // Outcomes.
  if (h.tension > 1) h.over += dt;
  else h.over = Math.max(0, h.over - dt * 0.8);
  if (h.tension < 0.08) h.slack += dt;
  else h.slack = Math.max(0, h.slack - dt * 2);

  // Wear: strain past the safe zone tires the rod (a stiff rod more than a soft one) and frays the line.
  const strain = Math.max(0, h.tension - 0.75);
  if (strain > 0) {
    if (rod.price > 0) setCondition(state, 'rod', rod.id, conditionOf(state, 'rod', rod.id) - dt * strain * 0.16 * (1 - rod.flex));
    const lineId = state.equipped.line;
    setCondition(state, 'line', lineId, conditionOf(state, 'line', lineId) - dt * strain * 0.05);
  }
  if (rod.price > 0 && conditionOf(state, 'rod', rod.id) <= 0) return endFight(state, 'rodbroke');
  if (fish.species.fight.bitesLine && !gearItem('line', state.equipped.line).biteproof && rng.chance(dt * (running ? 0.09 : 0.03))) {
    return endFight(state, 'bitten');
  }
  if (h.over > FIGHT.snapGrace) return endFight(state, 'snapped');
  if (h.slack > FIGHT.slipSeconds) return endFight(state, 'slipped');
  if (h.distance <= 18) return endFight(state, 'landed');
  if (input.reel && rng.chance(dt * 9)) play('reel', 0.25 + h.tension * 0.3);
  return null;
}

export function endFight(state, outcome) {
  const h = state.hooked;
  const fish = h.fish;
  state.hooked = null;
  state.lure = null;
  if (outcome === 'landed') {
    state.fish = state.fish.filter((f) => f !== fish);
    landCatch(state, fish);
    state.phase = 'landed';
    addSplash(state, BOAT.x + 90, WATERLINE, 16);
    play('land', 1);
  } else {
    fish.mode = 'flee';
    fish.facing = 1;
    state.phase = 'idle';
    const line = gearItem('line', state.equipped.line);
    const rod = gearItem('rod', state.equipped.rod);
    if (outcome === 'snapped') {
      setCondition(state, 'line', line.id, 0);
      say(state, `Snap! The ${line.name} broke. Respool it at the shop (B)`, 3.4, 'bad');
      play('snap', 1);
    } else if (outcome === 'bitten') {
      setCondition(state, 'line', line.id, 0);
      say(state, `Its teeth cut the ${line.name}! Only wire line holds a ${fish.species.name}`, 3.6, 'bad');
      play('snap', 0.8);
    } else if (outcome === 'rodbroke') {
      setCondition(state, 'rod', rod.id, 0);
      say(state, `Crack! The ${rod.name} broke. Mend it at the shop (B)`, 3.6, 'bad');
      play('snap', 1);
    } else {
      say(state, 'Too much slack, the hook slipped out', 3, 'bad');
      play('tick', 0.5);
    }
  }
  return outcome;
}
