// The screenshot scenes behind ?shot=fight|bite|catch|ledger|shop|oxbow. Each builds a day with the game's
// own functions (catches landed through the ledger, fish spawned by the school, the bite and fight
// run forward step by step with their real rules) so every frame is the game's own render, and the
// same seed always stages the same frame.

import { STEP } from './config.js';
import { createState } from './state.js';
import { SPECIES_BY_ID } from './species.js';
import { stockSpot, spawnFish, updateSchool, depthToY } from './school.js';
import { SPOT_BY_ID } from './spots.js';
import { updateLure } from './cast.js';
import { updateBites } from './bite.js';
import { startFight, updateFight } from './fight.js';
import { landCatch } from './ledger.js';
import { updateParticles } from './particles.js';

const H = (h, m = 0) => h * 60 + m;

function baseDay(seed, { spotId, minute, day, coins, gear }) {
  const state = createState(seed);
  state.screen = 'fish';
  state.spotId = spotId;
  state.minute = minute;
  state.day = day;
  state.coins = coins;
  for (const [slot, id] of Object.entries(gear)) {
    if (!state.owned[slot].includes(id)) state.owned[slot].push(id);
    state.equipped[slot] = id;
  }
  stockSpot(state);
  return state;
}

/** Lands a list of earlier fish through the real ledger, as if caught through the day. */
function earlierCatches(state, list) {
  const keepMinute = state.minute;
  const keepSpot = state.spotId;
  for (const [id, kg, minute, spotId] of list) {
    state.minute = minute;
    state.spotId = spotId;
    landCatch(state, { species: SPECIES_BY_ID[id], kg });
  }
  state.minute = keepMinute;
  state.spotId = keepSpot;
  state.catchCard = null;
}

function run(state, seconds, each) {
  for (let t = 0; t < seconds; t += STEP) {
    state.time += STEP;
    updateSchool(state, STEP);
    if (each && each() === 'stop') break;
    updateParticles(state, STEP);
  }
}

function placeLure(state, x, depth) {
  const spot = SPOT_BY_ID[state.spotId];
  const y = depthToY(spot, depth);
  state.lure = { x, y, fromX: x, fromY: y, toX: x, t: 1, bobberY: 300, restY: y, moved: 0, suitor: null, twitch: 0 };
}

function hookedFish(state, id, kg, x, depth) {
  const fish = spawnFish(state, SPOT_BY_ID[state.spotId]);
  fish.species = SPECIES_BY_ID[id];
  fish.kg = kg;
  fish.x = x;
  fish.y = depthToY(SPOT_BY_ID[state.spotId], depth);
  state.fish.push(fish);
  return fish;
}

const DAY_SO_FAR = [
  ['glasshead', 0.18, H(5, 40), 'reeds'],
  ['mudgill', 0.62, H(6, 10), 'reeds'],
  ['copperbream', 1.84, H(7, 5), 'reeds'],
  ['kelpwrasse', 1.31, H(11, 30), 'kelp'],
  ['tidemackerel', 0.96, H(15, 50), 'kelp'],
  ['kelpwrasse', 2.02, H(16, 40), 'kelp'],
];

const SCENES = {
  /** The cover: dusk on the Kelp Shelf, a big Snapjaw on a tight line in the middle of a run. */
  fight(seed) {
    const state = baseDay(seed, { spotId: 'kelp', minute: H(18, 52), day: 4, coins: 236, gear: { rod: 'ashline', line: 'braid', lure: 'spinner' } });
    earlierCatches(state, DAY_SO_FAR);
    run(state, 2);
    placeLure(state, 930, 0.62);
    const fish = hookedFish(state, 'snapjaw', 5.6, 930, 0.62);
    startFight(state, fish);
    run(state, 9, () => {
      const h = state.hooked;
      if (!h) return 'stop';
      const lean = h.surge > 0 ? -h.side : 0;
      updateFight(state, STEP, { reel: true, lean });
      if (state.time > 3.6 && h.surge > 0.3 && h.tension > 0.84 && h.distance > 300) return 'stop';
      return null;
    });
    return state;
  },

  /** Dawn in the reeds: the float plunges as a Copper Bream takes the crumb. */
  bite(seed) {
    const state = baseDay(seed, { spotId: 'reeds', minute: H(6, 24), day: 2, coins: 58, gear: { rod: 'willow', line: 'twine', lure: 'crumb' } });
    earlierCatches(state, DAY_SO_FAR.slice(0, 2));
    run(state, 3);
    placeLure(state, 760, 0.85);
    state.phase = 'waiting';
    const fish = hookedFish(state, 'copperbream', 2.1, 790, 0.82);
    fish.mode = 'nibble';
    fish.nibbles = 0;
    fish.timer = 0.05;
    state.lure.suitor = fish.id;
    run(state, 0.5, () => {
      updateLure(state, STEP);
      updateBites(state, STEP);
      return state.phase === 'bite' && state.time > 3.35 ? 'stop' : null;
    });
    return state;
  },

  /** Night in the trench: a Lantern Grouper hangs on the spring scale. */
  catch(seed) {
    const state = baseDay(seed, { spotId: 'trench', minute: H(20, 38), day: 6, coins: 480, gear: { rod: 'stormglass', line: 'wire', lure: 'glow' } });
    earlierCatches(state, [...DAY_SO_FAR, ['mooncod', 4.4, H(19, 10), 'trench'], ['inkspine', 2.2, H(19, 55), 'trench']]);
    run(state, 2);
    landCatch(state, { species: SPECIES_BY_ID.lanterngrouper, kg: 14.6 });
    state.phase = 'landed';
    state.catchCard.shownAt = state.time - 1.7;
    return state;
  },

  /** The day's ledger at the lantern hour: what each species brought in and what the day was worth. */
  ledger(seed) {
    const state = baseDay(seed, { spotId: 'trench', minute: H(21, 30), day: 5, coins: 312, gear: { rod: 'stormglass', line: 'wire', lure: 'glow' } });
    earlierCatches(state, [
      ...DAY_SO_FAR,
      ['reedpike', 3.9, H(17, 50), 'kelp'],
      ['ribbonfish', 1.7, H(18, 40), 'kelp'],
      ['mooncod', 5.2, H(19, 20), 'trench'],
      ['lanterngrouper', 11.8, H(20, 50), 'trench'],
    ]);
    run(state, 1);
    state.screen = 'ledger';
    return state;
  },

  /** Rain on Blackwater Oxbow: an Arapaima on the heavy cable, rolling away from the boat. */
  oxbow(seed) {
    const state = baseDay(seed, { spotId: 'oxbow', minute: H(14, 25), day: 9, coins: 2310, gear: { rod: 'ironwood', line: 'cable', lure: 'meat' } });
    state.owned.pass.push('oxbow');
    state.bait.meat = 2;
    state.weather = { sky: 'rain', rain: true, moon: 0.5, moonlit: false };
    state.condition.rod.ironwood = 0.71;
    earlierCatches(state, [
      ['oxbowshiner', 0.12, H(9, 5), 'oxbow'],
      ['piranha', 1.1, H(10, 40), 'oxbow'],
      ['alligatorgar', 21.4, H(12, 10), 'oxbow'],
    ]);
    stockSpot(state);
    run(state, 2);
    placeLure(state, 900, 0.7);
    const fish = hookedFish(state, 'arapaima', 52.6, 900, 0.7);
    startFight(state, fish);
    run(state, 9, () => {
      const h = state.hooked;
      if (!h) return 'stop';
      const lean = h.surge > 0 ? -h.side : 0;
      updateFight(state, STEP, { reel: h.surge <= 0 && h.tension < 0.8, lean });
      if (state.time > 4 && h.surge > 0.4 && h.tension > 0.7 && h.distance > 320) return 'stop';
      return null;
    });
    return state;
  },

  /** The dock shop with a full creel to sell. */
  shop(seed) {
    const state = baseDay(seed, { spotId: 'reeds', minute: H(12, 10), day: 3, coins: 164, gear: { rod: 'ashline', line: 'braid', lure: 'spinner' } });
    earlierCatches(state, DAY_SO_FAR);
    run(state, 1);
    state.screen = 'shop';
    state.shopTab = 'lure';
    state.shopCursor = 3;
    return state;
  },
};

export function stageShot(name, seed) {
  const scene = SCENES[name] ?? SCENES.fight;
  return scene(seed);
}
