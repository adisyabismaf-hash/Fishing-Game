// The whole game state in one object, how a new one is made, and how the parts that last between
// days (coins, gear, journal, day number) are saved to and loaded from localStorage.

import { DAY, SAVE_KEY, START_COINS, BOAT } from './config.js';
import { createRng } from './rng.js';

export function createState(seed = 1) {
  return {
    seed,
    rng: createRng(seed),
    screen: 'title',
    day: 1,
    minute: DAY.start,
    spotId: 'reeds',
    coins: START_COINS,
    owned: { rod: ['willow'], line: ['twine'], lure: ['crumb'] },
    equipped: { rod: 'willow', line: 'twine', lure: 'crumb' },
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
    time: 0,
    mouse: { x: 640, y: 360 },
    lastDay: null,
  };
}

/** The fields that carry over from day to day. */
function savedPart(state) {
  return {
    day: state.day,
    coins: state.coins,
    owned: state.owned,
    equipped: state.equipped,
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
