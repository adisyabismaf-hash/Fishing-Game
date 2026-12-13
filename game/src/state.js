// The whole game state in one object, how a new one is made, and how the parts that last between
// days (coins, gear, journal, day number) are saved to and loaded from localStorage.

import { DAY, SAVE_KEY, START_COINS, BOAT } from './config.js';
import { createRng } from './rng.js';
import { rollWeather } from './weather.js';

export function createState(seed = 1) {
  return {
    seed,
    rng: createRng(seed),
    screen: 'title',
    day: 1,
    minute: DAY.start,
    spotId: 'reeds',
    coins: START_COINS,
    owned: { rod: ['willow'], line: ['twine'], lure: ['crumb'], pass: [] },
    equipped: { rod: 'willow', line: 'twine', lure: 'crumb' },
    /** Baits on hand by id, and each rod's and line's condition (1 new, 0 broken; missing means new). */
    bait: {},
    condition: { rod: {}, line: {} },
    weather: rollWeather(seed, 1),
    phase: 'idle',
    cast: { power: 0, dir: 1, aimX: BOAT.x + 380 },
    lure: null,
    fish: [],
    hooked: null,
    catchCard: null,
    today: [],
    journal: {},
    lifetime: { days: 0, coins: 0, catches: 0 },
    particles: [],
    ripples: [],
    message: null,
    travel: null,
    shopCursor: 0,
    shopTab: 'rod',
    bagTab: 'rod',
    bagCursor: 0,
    time: 0,
    mouse: { x: 640, y: 360 },
    lastDay: null,
  };
}

/** The fields that carry over from day to day. */
function savedPart(state) {
  return {
    seed: state.seed,
    day: state.day,
    coins: state.coins,
    owned: state.owned,
    equipped: state.equipped,
    bait: state.bait,
    condition: state.condition,
    journal: state.journal,
    lifetime: state.lifetime,
    spotId: state.spotId,
  };
}

export function saveGame(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(savedPart(state)));
  } catch {
    // Private windows can refuse storage; the game plays on without a save.
  }
}

export function loadGame(state) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    Object.assign(state, savedPart({ ...savedPart(state), ...data }));
    // Saves from before baits, wear and passes existed get the new parts empty.
    state.owned.pass ??= [];
    state.bait ??= {};
    state.condition ??= { rod: {}, line: {} };
    state.condition.rod ??= {};
    state.condition.line ??= {};
    state.weather = rollWeather(state.seed, state.day);
    return true;
  } catch {
    return false;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Nothing to clear.
  }
}

/** Shows a short line of text over the water for a few seconds. */
export function say(state, text, seconds = 2.6, tone = 'info') {
  state.message = { text, until: state.time + seconds, tone };
}

/** A rod's or line's condition, 0 (broken) to 1 (new). */
export function conditionOf(state, slot, id) {
  return state.condition[slot][id] ?? 1;
}

export function setCondition(state, slot, id, value) {
  state.condition[slot][id] = Math.max(0, Math.min(1, value));
}

/** How many of a bait are on hand. */
export function baitCount(state, id) {
  return state.bait[id] ?? 0;
}
