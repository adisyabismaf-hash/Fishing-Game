// The fish swimming under the boat: who lives at the current spot and hour, how they cruise the
// water column, and how the crowd slowly changes as the day moves on (a fish whose feeding hours
// end drifts away and one that is feeding now takes its place).

import { WATERLINE, VIEW } from './config.js';
import { SPECIES, isFeeding } from './species.js';
import { SPOT_BY_ID } from './spots.js';

const LEFT = 360;
const RIGHT = VIEW.width - 30;

/**
 * The species that may appear at `spotId` at `minute`, weighted by rarity; feeding fish count far
 * more, and rain crowds the water with the aggressive hunters.
 */
function candidates(spotId, minute, weather) {
  return SPECIES.filter((s) => s.spots.includes(spotId)).map((s) => {
    let weight = s.rarity * (isFeeding(s, minute, weather) ? 1 : 0.08);
    if (weather?.rain) weight *= s.aggressive ? 2.2 : 0.7;
    return { species: s, weight };
  });
}

/** Y in pixels for a depth fraction at this spot. */
export function depthToY(spot, depth) {
  return WATERLINE + 18 + depth * (spot.floorY - WATERLINE - 36);
}

export function yToDepth(spot, y) {
  return Math.max(0, Math.min(1, (y - WATERLINE - 18) / (spot.floorY - WATERLINE - 36)));
}

let nextId = 1;

export function spawnFish(state, spot, fromEdge = false) {
  const { rng } = state;
  const pick = rng.weighted(candidates(spot.id, state.minute, state.weather)).species;
  const t = rng.next();
  const kg = pick.weight[0] + (pick.weight[1] - pick.weight[0]) * t * t;
  const depth = rng.range(pick.depth[0], pick.depth[1]);
  const facing = rng.chance(0.5) ? 1 : -1;
  const x = fromEdge ? (facing > 0 ? LEFT - 60 : RIGHT + 60) : rng.range(LEFT + 40, RIGHT - 40);
  return {
    id: nextId++,
    species: pick,
    kg: Math.round(kg * 100) / 100,
    x,
    y: depthToY(spot, depth),
    homeY: depthToY(spot, depth),
    vx: facing * pick.fight.speed * 0.25,
    facing,
    mode: 'cruise',
    timer: rng.range(2, 6),
    life: rng.range(40, 90),
    phase: rng.range(0, Math.PI * 2),
    nibbles: 0,
  };
}

/** Fills the spot with a fresh crowd, as on arriving. */
export function stockSpot(state) {
  const spot = SPOT_BY_ID[state.spotId];
  state.fish = [];
  for (let i = 0; i < spot.population; i += 1) state.fish.push(spawnFish(state, spot));
}

/** Moves every free fish (not the hooked one) for one step and turns the crowd over slowly. */
export function updateSchool(state, dt) {
  const spot = SPOT_BY_ID[state.spotId];
  const { rng } = state;
  for (const fish of state.fish) {
    if (fish.mode === 'hooked') continue;
    fish.phase += dt * (2 + fish.species.fight.speed / 60);
    fish.life -= dt;
    if (fish.mode === 'cruise') {
      fish.timer -= dt;
      if (fish.timer <= 0) {
        fish.timer = rng.range(2, 7);
        if (rng.chance(0.35)) fish.facing *= -1;
        fish.homeY = depthToY(spot, rng.range(fish.species.depth[0], fish.species.depth[1]));
      }
      const cruise = fish.species.fight.speed * 0.22;
      fish.vx += (fish.facing * cruise - fish.vx) * Math.min(1, dt * 1.5);
      fish.y += (fish.homeY - fish.y) * Math.min(1, dt * 0.6);
      if (fish.x < LEFT && fish.facing < 0 && fish.life > 0) fish.facing = 1;
      if (fish.x > RIGHT && fish.facing > 0 && fish.life > 0) fish.facing = -1;
    } else if (fish.mode === 'flee') {
      fish.vx += (fish.facing * fish.species.fight.speed * 1.6 - fish.vx) * Math.min(1, dt * 3);
      fish.y += (fish.homeY + 40 - fish.y) * Math.min(1, dt);
    }
    fish.x += fish.vx * dt;
  }
  // Fish that left the frame (fleeing or at the end of their stay) are replaced from the edges.
  state.fish = state.fish.filter((f) => f.mode === 'hooked' || (f.x > LEFT - 140 && f.x < RIGHT + 140));
  const free = state.fish.filter((f) => f.mode !== 'hooked').length;
  if (free < spot.population && rng.chance(dt * 0.6)) state.fish.push(spawnFish(state, spot, true));
  for (const fish of state.fish) {
    if (fish.mode === 'cruise' && fish.life <= 0) fish.mode = 'flee';
  }
}
