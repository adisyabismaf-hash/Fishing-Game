// The dock shop. Five shelves: rods, lines and lures (bought once, then equipped), baits (bought in
// packs and used up, or cut from the creel's own fish) and the workbench, where broken or worn rods
// and lines are mended and the ferry pass to the oxbow is sold. Every shelf is a list of rows, each
// with what it shows and what ENTER or a click on it does, so drawing and input share one list.

import { GEAR, RODS, LINES, LURES, PASSES, gearItem, repairCost } from './gear.js';
import { SPECIES_BY_ID, SIZE_NAMES } from './species.js';
import { sellCreel } from './ledger.js';
import { say, saveGame, conditionOf, setCondition, baitCount } from './state.js';
import { play } from './audio.js';

export const SHELVES = ['rod', 'line', 'lure', 'bait', 'bench'];
export const SHELF_NAMES = { rod: 'Rods', line: 'Lines', lure: 'Lures', bait: 'Bait', bench: 'Workbench' };

export function owns(state, slot, id) {
  return state.owned[slot].includes(id);
}

function pay(state, price, what) {
  if (state.coins < price) {
    say(state, `Need ${price - state.coins} more coins for ${what}`, 2.2, 'bad');
    play('tick', 0.2);
    return false;
  }
  state.coins -= price;
  return true;
}

/** Buys the item if affordable, or equips it if already owned. Returns what happened. */
export function buyOrEquip(state, slot, id) {
  const item = gearItem(slot, id);
  if (!item) return 'none';
  if (owns(state, slot, id)) {
    state.equipped[slot] = id;
    saveGame(state);
    play('tick', 0.5);
    return 'equipped';
  }
  if (!pay(state, item.price, `the ${item.name}`)) return 'poor';
  state.owned[slot].push(id);
  state.equipped[slot] = id;
  saveGame(state);
  say(state, `Bought the ${item.name}`, 2, 'good');
  play('coin', 1);
  return 'bought';
}

/**
 * A bait row: with some on hand and another lure on the hook, puts this bait on; otherwise buys
 * another pack (or cuts another fish from the creel).
 */
export function buyBait(state, id) {
  const item = gearItem('lure', id);
  const have = baitCount(state, id);
  if (have > 0 && state.equipped.lure !== id) {
    state.equipped.lure = id;
    saveGame(state);
    say(state, `${item.name} on the hook (${have} left)`, 2, 'good');
    play('tick', 0.5);
    return 'equipped';
  }
  if (item.fromCreel) return cutBait(state, id);
  if (!pay(state, item.price, `a pack of ${item.name}`)) return 'poor';
  state.bait[id] = have + item.pack;
  state.equipped.lure = id;
  saveGame(state);
  say(state, `Bought ${item.pack} ${item.name}, on the hook (${state.bait[id]} on hand)`, 2.4, 'good');
  play('coin', 1);
  return 'bought';
}

/** The unsold creel fish that can be cut into this bait: the smallest of the right size. */
function creelFishFor(state, item) {
  return state.today
    .filter((c) => !c.sold && SPECIES_BY_ID[c.speciesId].size === item.fromCreel)
    .sort((a, b) => a.value - b.value)[0];
}

/** Turns one fish from the creel into bait instead of selling it. */
export function cutBait(state, id) {
  const item = gearItem('lure', id);
  const fish = creelFishFor(state, item);
  if (!fish) {
    say(state, `No ${SIZE_NAMES[item.fromCreel]} in the creel to make ${item.name}`, 2.6, 'bad');
    play('tick', 0.2);
    return 'none';
  }
  fish.sold = true;
  fish.value = 0;
  fish.bait = true;
  state.bait[id] = baitCount(state, id) + item.give;
  state.equipped.lure = id;
  saveGame(state);
  say(state, `${SPECIES_BY_ID[fish.speciesId].name} made into ${item.give} ${item.name}`, 2.6, 'good');
  play('tick', 0.7);
  return 'cut';
}

export function repair(state, slot, id) {
  const item = gearItem(slot, id);
  const cost = repairCost(slot, id, conditionOf(state, slot, id));
  if (conditionOf(state, slot, id) >= 1) {
    say(state, `The ${item.name} is as good as new`, 1.8);
    return 'none';
  }
  if (!pay(state, cost, `mending the ${item.name}`)) return 'poor';
  setCondition(state, slot, id, 1);
  saveGame(state);
  say(state, cost ? `${slot === 'line' ? 'Respooled' : 'Mended'} the ${item.name} for ${cost}` : `Old Wren mended the ${item.name} for free`, 2.4, 'good');
  play('coin', 0.8);
  return 'mended';
}

export function buyPass(state, id) {
  const pass = PASSES.find((p) => p.id === id);
  if (state.owned.pass.includes(id)) {
    say(state, 'You already hold that pass. Press 4 on the water to go.', 2.2);
    return 'none';
  }
  if (!pay(state, pass.price, `the ${pass.name}`)) return 'poor';
  state.owned.pass.push(id);
  saveGame(state);
  say(state, `Bought the ${pass.name}. Press 4 on the water to ride up the river`, 3, 'good');
  play('coin', 1);
  return 'bought';
}

function conditionText(c) {
  if (c <= 0) return 'BROKEN';
  return `${Math.round(c * 100)}%`;
}

/**
 * The rows of the open shelf: { id, name, note, icon: { slot, item }, right: { text, tone } or
 * { price }, act(state) }.
 */
export function shelfRows(state) {
  const tab = state.shopTab;
  if (tab === 'rod' || tab === 'line') {
    return GEAR[tab].map((item) => gearRow(state, tab, item));
  }
  if (tab === 'lure') {
    return LURES.filter((l) => !l.bait).map((item) => gearRow(state, 'lure', item));
  }
  if (tab === 'bait') {
    return LURES.filter((l) => l.bait).map((item) => {
      const have = baitCount(state, item.id);
      const using = state.equipped.lure === item.id;
      let right;
      if (using) right = { text: `ON HOOK · ${have}`, tone: 'good', sub: item.fromCreel ? 'ENTER cuts another' : 'ENTER buys another pack' };
      else if (item.fromCreel) right = { text: have ? `${have} · ENTER to use` : creelFishFor(state, item) ? 'CUT FROM CREEL' : 'NEEDS A FISH', tone: have || creelFishFor(state, item) ? 'info' : 'muted' };
      else right = { price: item.price, sub: have ? `${have} on hand · ENTER to use` : null };
      return { id: item.id, name: item.name, note: item.note, icon: { slot: 'lure', item }, right, act: (s) => buyBait(s, item.id) };
    });
  }
  // The workbench: the rod and line in use, any other owned one that is worn, then the ferry pass.
  const rows = [];
  for (const [slot, list] of [['rod', RODS], ['line', LINES]]) {
    for (const item of list) {
      if (!owns(state, slot, item.id)) continue;
      if (state.equipped[slot] !== item.id && conditionOf(state, slot, item.id) >= 1) continue;
      const c = conditionOf(state, slot, item.id);
      const cost = repairCost(slot, item.id, c);
      rows.push({
        id: `${slot}:${item.id}`,
        name: `${slot === 'line' ? 'Respool' : 'Mend'} ${item.name}`,
        note: `Condition ${conditionText(c)}${state.equipped[slot] === item.id ? ' · in use' : ''}`,
        icon: { slot, item },
        right: c >= 1 ? { text: 'GOOD AS NEW', tone: 'muted' } : cost === 0 ? { text: 'FREE', tone: 'good' } : { price: cost },
        act: (s) => repair(s, slot, item.id),
      });
    }
  }
  rows.splice(6);
  for (const pass of PASSES) {
    const have = state.owned.pass.includes(pass.id);
    rows.push({
      id: `pass:${pass.id}`,
      name: pass.name,
      note: pass.note,
      icon: { slot: 'pass', item: pass },
      right: have ? { text: 'OWNED', tone: 'good' } : { price: pass.price },
      act: (s) => buyPass(s, pass.id),
    });
  }
  return rows;
}

function gearRow(state, slot, item) {
  const have = owns(state, slot, item.id);
  const using = state.equipped[slot] === item.id;
  let right;
  if (using) right = { text: 'IN USE', tone: 'good' };
  else if (have) right = { text: 'OWNED · equip', tone: 'info' };
  else right = { price: item.price };
  if (have && slot !== 'lure' && conditionOf(state, slot, item.id) < 1) {
    right = { ...right, sub: `condition ${conditionText(conditionOf(state, slot, item.id))}` };
  }
  return { id: item.id, name: item.name, note: item.note, icon: { slot, item }, right, act: (s) => buyOrEquip(s, slot, item.id) };
}

/** ENTER or a click on row `i` of the open shelf. */
export function actOnRow(state, i) {
  const row = shelfRows(state)[i];
  return row ? row.act(state) : 'none';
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
  const n = shelfRows(state).length;
  state.shopCursor = (state.shopCursor + delta + n) % n;
}

export function switchShelf(state, delta) {
  const i = SHELVES.indexOf(state.shopTab);
  state.shopTab = SHELVES[(i + delta + SHELVES.length) % SHELVES.length];
  state.shopCursor = 0;
}
