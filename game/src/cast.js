// Casting: the power meter that swings while the button is held, the lure's arc through the air,
// its sink to the depth the lure is made for, and nudging it up or down once it rests.
// The rod in hand sets how far a full cast flies; the lure or bait sets how deep it sinks. A broken
// rod or snapped line keeps the boat from casting until the shop mends it.

import { BOAT, CAST, WATERLINE, VIEW } from './config.js';
import { gearItem } from './gear.js';
import { SPOT_BY_ID } from './spots.js';
import { depthToY } from './school.js';
import { addRipple, addSplash } from './particles.js';
import { play } from './audio.js';
import { conditionOf } from './state.js';

/** Where the rod tip is, with the rod raised a little more when `lift` (0..1) is up. */
export function rodTip(state, lift = 0) {
  const bend = state.hooked ? state.hooked.tension : 0;
  return { x: BOAT.x + 96 - lift * 14 + bend * 26, y: BOAT.y - 118 - lift * 18 + bend * 44 };
}

export function castRange(state) {
  const rod = gearItem('rod', state.equipped.rod);
  return Math.min(VIEW.width - 70 - BOAT.x, CAST.baseRange * rod.range);
}

/** Why the boat cannot cast right now (a broken rod or line), or null when it can. */
export function gearProblem(state) {
  const rod = gearItem('rod', state.equipped.rod);
  const line = gearItem('line', state.equipped.line);
  if (conditionOf(state, 'rod', rod.id) <= 0) return `The ${rod.name} is broken. Mend it at the shop (B) or swap rods in the bag (I)`;
  if (conditionOf(state, 'line', line.id) <= 0) return `The ${line.name} is snapped. Respool it at the shop (B) or swap lines in the bag (I)`;
  return null;
}

export function beginCharge(state) {
  state.phase = 'charging';
  state.cast.power = 0;
  state.cast.dir = 1;
}

/** Swings the power meter up and down while the button is held. */
export function updateCharge(state, dt) {
  const c = state.cast;
  c.power += c.dir * CAST.meterSpeed * dt;
  if (c.power >= 1) {
    c.power = 1;
    c.dir = -1;
  } else if (c.power <= 0) {
    c.power = 0;
    c.dir = 1;
  }
}

export function releaseCast(state) {
  const tip = rodTip(state);
  const reach = CAST.minRange + (castRange(state) - CAST.minRange) * state.cast.power;
  state.lure = {
    x: tip.x,
    y: tip.y,
    fromX: tip.x,
    fromY: tip.y,
    toX: Math.min(VIEW.width - 60, BOAT.x + 60 + reach),
    t: 0,
    bobberY: WATERLINE,
    restY: WATERLINE,
    moved: 0,
    suitor: null,
    twitch: 0,
  };
  state.phase = 'flying';
  play('whoosh', 0.5 + state.cast.power * 0.5);
}

/** The lure's flight, splash-down and sink to its resting depth. */
export function updateLure(state, dt) {
  const lure = state.lure;
  if (!lure) return;
  const spot = SPOT_BY_ID[state.spotId];
  if (state.phase === 'flying') {
    lure.t += dt / CAST.flightSeconds;
    const t = Math.min(1, lure.t);
    lure.x = lure.fromX + (lure.toX - lure.fromX) * t;
    lure.y = lure.fromY + (WATERLINE - lure.fromY) * t - Math.sin(Math.PI * t) * 150;
    if (t >= 1) {
      state.phase = 'sinking';
      const sink = gearItem('lure', state.equipped.lure).sink;
      lure.restY = depthToY(spot, sink * 0.96);
      addSplash(state, lure.x, WATERLINE, 10);
      addRipple(state, lure.x, 1.2);
      play('plop', 0.8);
    }
  } else if (state.phase === 'sinking' || state.phase === 'waiting') {
    if (lure.y < lure.restY) lure.y = Math.min(lure.restY, lure.y + CAST.sinkSpeed * dt * 1.6);
    else if (lure.y > lure.restY) lure.y = Math.max(lure.restY, lure.y - CAST.sinkSpeed * dt);
    if (state.phase === 'sinking' && Math.abs(lure.y - lure.restY) < 1) state.phase = 'waiting';
  }
  lure.twitch = Math.max(0, lure.twitch - dt * 3);
  const bob = Math.sin(state.time * 2.2 + lure.x * 0.01) * 2;
  lure.bobberY = WATERLINE - 2 + bob + lure.twitch * 9;
}

/** Up/down while the lure rests: raise it toward the surface or let it drop toward the floor. */
export function nudgeLure(state, direction, dt) {
  const lure = state.lure;
  if (!lure || (state.phase !== 'waiting' && state.phase !== 'sinking')) return;
  const spot = SPOT_BY_ID[state.spotId];
  lure.restY = Math.max(depthToY(spot, 0), Math.min(depthToY(spot, 1), lure.restY + direction * 90 * dt));
  lure.moved = 1;
}

/** Reeling with no fish on: winds the lure back toward the boat; a moving lure draws hunters. */
export function retrieve(state, dt) {
  const lure = state.lure;
  if (!lure) return false;
  lure.x -= 70 * dt;
  lure.restY = Math.max(WATERLINE + 16, lure.restY - 12 * dt);
  lure.moved = 1;
  if (lure.x <= BOAT.x + 80) {
    state.lure = null;
    state.phase = 'idle';
    return true;
  }
  return false;
}
