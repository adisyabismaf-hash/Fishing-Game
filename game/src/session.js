// The game's flow: which screen is up (title, fishing, shop, journal, catch card, day's ledger), what
// each key and click does there, and the fishing loop's phases (idle, charging, flying, sinking,
// waiting, bite, fighting, landed) with the clock moving the day toward night.

import { DAY, STEP } from './config.js';
import { SPOTS, SPOT_BY_ID } from './spots.js';
import { beginCharge, updateCharge, releaseCast, updateLure, nudgeLure, retrieve, gearProblem } from './cast.js';
import { updateBites, strike } from './bite.js';
import { updateFight } from './fight.js';
import { stockSpot, updateSchool } from './school.js';
import { updateParticles } from './particles.js';
import { sellCreel, startNextDay } from './ledger.js';
import { actOnRow, sellAtShop, moveShopCursor, switchShelf, SHELVES } from './shop.js';
import { actionHeld, actionPressed, isHeld, wasPressed } from './input.js';
import { say, loadGame, clearSave, createState } from './state.js';
import { toggleMute } from './audio.js';
import { weatherTip } from './weather.js';
import { actOnBagRow, moveBagCursor, switchBagTab, openBag, BAG_TABS } from './inventory.js';
import { shopLayout, bagLayout, ledgerLayout } from './draw/panels.js';

const inside = (m, r) => m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h;

export function startGame(state, fresh) {
  if (fresh) {
    clearSave();
    Object.assign(state, createState(state.seed), { screen: 'fish' });
  } else {
    loadGame(state);
    state.screen = 'fish';
  }
  state.minute = DAY.start;
  stockSpot(state);
  say(state, `Day ${state.day} at ${SPOT_BY_ID[state.spotId].name}. ${weatherTip(state.weather, state.day)}.`, 4);
}

export function travelTo(state, spotId) {
  if (spotId === state.spotId) return;
  const spot = SPOT_BY_ID[spotId];
  if (spot.pass && !state.owned.pass.includes(spot.pass)) {
    say(state, `${spot.name} needs the ferry pass from the shop's workbench (B)`, 3, 'bad');
    return;
  }
  state.travel = { to: spotId, t: 0 };
  state.phase = 'travel';
  state.lure = null;
}

export function endDay(state) {
  state.screen = 'ledger';
  state.phase = 'idle';
  state.lure = null;
  state.hooked = null;
}

/** One fixed step of the whole game under this frame's input. */
export function updateGame(state, frame, dt = STEP) {
  state.time += dt;
  state.mouse = frame.mouse;
  if (wasPressed(frame, 'KeyM')) say(state, toggleMute() ? 'Sound off' : 'Sound on', 1.4);

  switch (state.screen) {
    case 'title':
      if (wasPressed(frame, 'Enter', 'Space') || frame.mouse.clicked) startGame(state, false);
      else if (wasPressed(frame, 'KeyN')) startGame(state, true);
      break;
    case 'shop':
      updateShopScreen(state, frame);
      break;
    case 'bag':
      updateBagScreen(state, frame);
      break;
    case 'journal':
      if (wasPressed(frame, 'Escape', 'KeyJ', 'Enter') || frame.mouse.clicked) state.screen = 'fish';
      break;
    case 'ledger':
      updateLedgerScreen(state, frame);
      break;
    default:
      updateFishing(state, frame, dt);
  }
  updateParticles(state, dt);
  if (state.message && state.time > state.message.until) state.message = null;
}

function updateShopScreen(state, frame) {
  if (wasPressed(frame, 'Escape', 'KeyB')) state.screen = 'fish';
  if (wasPressed(frame, 'ArrowLeft', 'KeyA')) switchShelf(state, -1);
  if (wasPressed(frame, 'ArrowRight', 'KeyD', 'Tab')) switchShelf(state, 1);
  if (wasPressed(frame, 'ArrowUp', 'KeyW')) moveShopCursor(state, -1);
  if (wasPressed(frame, 'ArrowDown', 'KeyS')) moveShopCursor(state, 1);
  if (wasPressed(frame, 'Enter', 'Space')) actOnRow(state, state.shopCursor);
  if (wasPressed(frame, 'KeyE')) sellAtShop(state);
  if (!frame.mouse.clicked) return;
  const layout = shopLayout(state);
  layout.tabs.forEach((tab, i) => {
    if (inside(frame.mouse, tab)) {
      state.shopTab = SHELVES[i];
      state.shopCursor = 0;
    }
  });
  layout.items.forEach((row, i) => {
    if (inside(frame.mouse, row)) {
      state.shopCursor = i;
      actOnRow(state, i);
    }
  });
  if (inside(frame.mouse, layout.sell)) sellAtShop(state);
  if (inside(frame.mouse, layout.close)) state.screen = 'fish';
}

function updateBagScreen(state, frame) {
  if (wasPressed(frame, 'Escape', 'KeyI')) state.screen = 'fish';
  if (wasPressed(frame, 'ArrowLeft', 'KeyA')) switchBagTab(state, -1);
  if (wasPressed(frame, 'ArrowRight', 'KeyD', 'Tab')) switchBagTab(state, 1);
  if (wasPressed(frame, 'ArrowUp', 'KeyW')) moveBagCursor(state, -1);
  if (wasPressed(frame, 'ArrowDown', 'KeyS')) moveBagCursor(state, 1);
  if (wasPressed(frame, 'Enter', 'Space')) actOnBagRow(state, state.bagCursor);
  if (!frame.mouse.clicked) return;
  const layout = bagLayout(state);
  layout.tabs.forEach((tab, i) => {
    if (inside(frame.mouse, tab)) {
      state.bagTab = BAG_TABS[i];
      state.bagCursor = 0;
    }
  });
  layout.items.forEach((row, i) => {
    if (inside(frame.mouse, row)) {
      state.bagCursor = i;
      actOnBagRow(state, i);
    }
  });
  if (inside(frame.mouse, layout.close)) state.screen = 'fish';
}

function updateLedgerScreen(state, frame) {
  const layout = ledgerLayout();
  if (wasPressed(frame, 'Enter', 'Space') || (frame.mouse.clicked && inside(frame.mouse, layout.next))) {
    sellCreel(state);
    startNextDay(state);
    state.screen = 'fish';
    stockSpot(state);
    say(state, `Day ${state.day}. ${weatherTip(state.weather, state.day)}.`, 4);
  }
}

function updateFishing(state, frame, dt) {
  const busy = state.phase === 'fighting' || state.phase === 'bite';
  if (state.phase !== 'travel' && state.phase !== 'landed') {
    state.minute += dt * DAY.minutesPerSecond * (state.phase === 'idle' ? 0.8 : 1);
  }
  if (state.minute >= DAY.end && !busy && state.phase !== 'landed') {
    say(state, 'Night has fallen. Time to row home.', 3);
    endDay(state);
    return;
  }
  updateSchool(state, dt);
  updateLure(state, dt);

  // Keys that only work with the line in.
  if (state.phase === 'idle') {
    for (const spot of SPOTS) {
      if (wasPressed(frame, `Digit${spot.key}`, `Numpad${spot.key}`)) travelTo(state, spot.id);
    }
    if (wasPressed(frame, 'KeyB')) {
      state.screen = 'shop';
      return;
    }
    if (wasPressed(frame, 'KeyI')) {
      openBag(state);
      return;
    }
    if (wasPressed(frame, 'KeyJ')) {
      state.screen = 'journal';
      return;
    }
    if (wasPressed(frame, 'KeyH')) {
      endDay(state);
      return;
    }
  }

  const lean = (isHeld(frame, 'KeyD', 'ArrowRight') ? 1 : 0) - (isHeld(frame, 'KeyA', 'ArrowLeft') ? 1 : 0);
  const vertical = (isHeld(frame, 'KeyS', 'ArrowDown') ? 1 : 0) - (isHeld(frame, 'KeyW', 'ArrowUp') ? 1 : 0) + frame.mouse.wheel * 4;

  switch (state.phase) {
    case 'idle':
      if (actionPressed(frame)) {
        const problem = gearProblem(state);
        if (problem) say(state, problem, 2.6, 'bad');
        else beginCharge(state);
      }
      break;
    case 'charging':
      updateCharge(state, dt);
      if (!actionHeld(frame)) releaseCast(state);
      break;
    case 'sinking':
    case 'waiting':
      if (vertical) nudgeLure(state, vertical, dt);
      if (actionPressed(frame)) strike(state);
      else if (actionHeld(frame) && state.phase === 'waiting') retrieve(state, dt);
      updateBites(state, dt);
      break;
    case 'bite':
      if (actionPressed(frame)) strike(state);
      updateBites(state, dt);
      break;
    case 'fighting':
      updateFight(state, dt, { reel: actionHeld(frame), lean });
      break;
    case 'landed':
      if (state.time - state.catchCard.shownAt > 0.6 && (actionPressed(frame) || wasPressed(frame, 'Enter', 'Escape'))) {
        state.catchCard = null;
        state.phase = 'idle';
      }
      break;
    case 'travel':
      state.travel.t += dt / 1.6;
      if (state.travel.t >= 0.5 && state.spotId !== state.travel.to) {
        const from = SPOT_BY_ID[state.spotId];
        const there = SPOT_BY_ID[state.travel.to];
        state.spotId = there.id;
        state.minute += Math.max(there.travelMinutes ?? DAY.travelMinutes, from.travelMinutes ?? DAY.travelMinutes);
        stockSpot(state);
      }
      if (state.travel.t >= 1) {
        state.travel = null;
        state.phase = 'idle';
        const spot = SPOT_BY_ID[state.spotId];
        say(state, `${spot.name}: ${spot.blurb}`, 3.2);
      }
      break;
    default:
      break;
  }
}
