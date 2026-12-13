// The dock shop: the gear on its three shelves (rods, lines, lures), buying with the day's coins,
// equipping what is owned, and selling the creel.

import { GEAR } from './gear.js';
import { sellCreel } from './ledger.js';
import { say, saveGame } from './state.js';
import { play } from './audio.js';

export const SHELVES = ['rod', 'line', 'lure'];
export const SHELF_NAMES = { rod: 'Rods', line: 'Lines', lure: 'Lures' };

export function shelfItems(state) {
  return GEAR[state.shopTab];
}

export function owns(state, slot, id) {
  return state.owned[slot].includes(id);
}

/** Buys the item if affordable, or equips it if already owned. Returns what happened. */
export function buyOrEquip(state, slot, id) {
  const item = GEAR[slot].find((g) => g.id === id);
  if (!item) return 'none';
  if (owns(state, slot, id)) {
    state.equipped[slot] = id;
    saveGame(state);
    play('tick', 0.5);
    return 'equipped';
  }
  if (state.coins < item.price) {
    say(state, `Need ${item.price - state.coins} more coins for the ${item.name}`, 2.2, 'bad');
    play('tick', 0.2);
    return 'poor';
  }
  state.coins -= item.price;
  state.owned[slot].push(id);
  state.equipped[slot] = id;
  saveGame(state);
  say(state, `Bought the ${item.name}`, 2, 'good');
  play('coin', 1);
  return 'bought';
}

export function sellAtShop(state) {
  const coins = sellCreel(state);
  if (coins > 0) {
    say(state, `Sold the creel for ${coins} coins`, 2.4, 'good');
    play('coin', 1);
  } else {
    say(state, 'The creel is empty', 1.6);
  }
  return coins;
}

export function moveShopCursor(state, delta) {
  const n = shelfItems(state).length;
  state.shopCursor = (state.shopCursor + delta + n) % n;
}

export function switchShelf(state, delta) {
  const i = SHELVES.indexOf(state.shopTab);
  state.shopTab = SHELVES[(i + delta + SHELVES.length) % SHELVES.length];
  state.shopCursor = 0;
}
