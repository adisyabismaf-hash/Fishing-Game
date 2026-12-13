// From a resting lure to a hooked fish: which fish notice the lure (their taste for it, whether they
// are feeding now, how close the lure hangs to their depth), the nibbles that only twitch the float,
// the real bite that drags it under, and the strike that must land inside the bite's short window.

import { WATERLINE } from './config.js';
import { isFeeding, lureAppeal } from './species.js';
import { gearItem } from './gear.js';
import { SPOT_BY_ID } from './spots.js';
import { yToDepth } from './school.js';
import { startFight } from './fight.js';
import { addRipple, addSplash } from './particles.js';
import { say, baitCount } from './state.js';
import { play } from './audio.js';

const NOTICE_RADIUS = 300;
const BITE_WINDOW = 0.85;

/** How keen a fish is on the lure as it hangs now: 0 is not at all. */
export function interest(state, fish) {
  const lure = state.lure;
  const lureItem = gearItem('lure', state.equipped.lure);
  const spot = SPOT_BY_ID[state.spotId];
  let keen = lureAppeal(fish.species, lureItem.kind);
  if (!isFeeding(fish.species, state.minute, state.weather)) keen *= 0.06;
  if (state.weather?.rain && fish.species.aggressive) keen *= 1.4;
  const depth = yToDepth(spot, lure.y);
  const [lo, hi] = fish.species.depth;
  const off = depth < lo ? lo - depth : depth > hi ? depth - hi : 0;
  keen *= Math.max(0, 1 - off * 3.2);
  // Hunters come to a lure that moves; bottom feeders to one that sits still.
  if (lureItem.kind === 'spinner') keen *= lure.moved > 0.2 ? 1.5 : 0.55;
  if (lureItem.kind === 'crumb') keen *= lure.moved > 0.2 ? 0.6 : 1.15;
  if (lureItem.kind === 'glow' && state.minute > 19 * 60) keen *= 1.4;
  return keen;
}

export function updateBites(state, dt) {
  const lure = state.lure;
  if (!lure || (state.phase !== 'waiting' && state.phase !== 'bite')) return;
  lure.moved = Math.max(0, lure.moved - dt * 0.5);
  const { rng } = state;

  if (!lure.suitor) {
    for (const fish of state.fish) {
      if (fish.mode !== 'cruise') continue;
      const d = Math.hypot(fish.x - lure.x, fish.y - lure.y);
      if (d > NOTICE_RADIUS) continue;
      if (rng.chance(interest(state, fish) * dt * 0.45)) {
        fish.mode = 'approach';
        fish.nibbles = rng.int(1, 3);
        fish.timer = 0;
        lure.suitor = fish.id;
        break;
      }
    }
    return;
  }

  const fish = state.fish.find((f) => f.id === lure.suitor);
  if (!fish) {
    lure.suitor = null;
    return;
  }
  const dx = lure.x - fish.x;
  const dy = lure.y - fish.y;
  const d = Math.hypot(dx, dy);
  fish.facing = dx > 0 ? 1 : -1;
  if (fish.mode === 'approach') {
    const speed = fish.species.fight.speed * 0.45;
    if (d > 16) {
      fish.vx = (dx / d) * speed;
      fish.y += (dy / d) * speed * dt;
    } else {
      fish.vx = 0;
      fish.mode = 'nibble';
      fish.timer = rng.range(0.6, 1.4);
    }
  } else if (fish.mode === 'nibble') {
    fish.vx = 0;
    fish.x += (lure.x - fish.facing * 16 - fish.x) * Math.min(1, dt * 4);
    fish.timer -= dt;
    if (fish.timer <= 0) {
      if (fish.nibbles > 0) {
        fish.nibbles -= 1;
        fish.timer = rng.range(0.7, 1.6);
        lure.twitch = 0.45;
        addRipple(state, lure.x, 0.5);
        play('tick', 0.4);
      } else {
        useBait(state);
        fish.mode = 'bite';
        fish.timer = BITE_WINDOW + gearItem('rod', state.equipped.rod).flex * 0.6;
        lure.twitch = 1.6;
        state.phase = 'bite';
        addSplash(state, lure.x, WATERLINE, 6);
        addRipple(state, lure.x, 1);
        play('bite', 1);
      }
    }
  } else if (fish.mode === 'bite') {
    fish.timer -= dt;
    lure.twitch = 1.6;
    if (fish.timer <= 0) {
      fish.mode = 'flee';
      fish.facing = rng.chance(0.5) ? 1 : -1;
      lure.suitor = null;
      state.phase = 'waiting';
      say(state, 'Too slow, it spat the hook', 2.4, 'bad');
    }
  }
}

/** The strike: right on a bite hooks the fish; on a nibble or empty water it spooks whatever was near. */
export function strike(state) {
  const lure = state.lure;
  if (!lure) return;
  const fish = lure.suitor ? state.fish.find((f) => f.id === lure.suitor) : null;
  if (state.phase === 'bite' && fish && fish.mode === 'bite') {
    startFight(state, fish);
    play('hook', 1);
    return;
  }
  if (fish) {
    fish.mode = 'flee';
    fish.facing = fish.x > lure.x ? 1 : -1;
    lure.suitor = null;
    say(state, 'Too early, only a nibble', 2.2, 'bad');
  } else {
    say(state, 'Nothing on the line yet', 1.6);
  }
  lure.twitch = 0.6;
  addRipple(state, lure.x, 0.6);
  play('tick', 0.3);
}

/** A real bite takes the bait off the hook, landed or not; the last one put back on the Crumb Ball. */
export function useBait(state) {
  const item = gearItem('lure', state.equipped.lure);
  if (!item?.bait) return;
  state.bait[item.id] = Math.max(0, baitCount(state, item.id) - 1);
  if (state.bait[item.id] === 0) {
    state.equipped.lure = 'crumb';
    say(state, `That was the last ${item.name}. Back to the Crumb Ball.`, 2.6, 'bad');
  }
}
