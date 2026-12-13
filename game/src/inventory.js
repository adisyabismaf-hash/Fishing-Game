// The tackle bag (key I): only what the angler owns, with bait counts and rod/line condition.
// ENTER or a click puts the chosen rod, line, lure or bait to use. Nothing is bought here; the
// rows share the shop's row shape so the same drawing code shows them.

import { RODS, LINES, LURES } from './gear.js';
import { SIZE_NAMES } from './species.js';
import { say, saveGame, conditionOf, baitCount } from './state.js';
import { play } from './audio.js';

export const BAG_TABS = ['rod', 'line', 'lure', 'bait'];
export const BAG_NAMES = { rod: 'Rods', line: 'Lines', lure: 'Lures', bait: 'Bait' };

function conditionText(c) {
  return c <= 0 ? 'BROKEN' : `${Math.round(c * 100)}%`;
}

function equip(state, slot, item, extra = '') {
  if (state.equipped[slot] === item.id) {
    say(state, `The ${item.name} is already in use`, 1.6);
    return 'none';
  }
  state.equipped[slot] = item.id;
  saveGame(state);
  say(state, `${slot === 'lure' ? `${item.name} on the hook` : `Switched to the ${item.name}`}${extra}`, 2, 'good');
  play('tick', 0.5);
  return 'equipped';
}

/** Rows of the open bag tab, in the shop's row shape: { id, name, note, icon, right, act }. */
export function bagRows(state) {
  const tab = state.bagTab;
  if (tab === 'rod' || tab === 'line') {
    const list = tab === 'rod' ? RODS : LINES;
    return list
      .filter((item) => state.owned[tab].includes(item.id))
      .map((item) => {
        const c = conditionOf(state, tab, item.id);
        const using = state.equipped[tab] === item.id;
        const tone = c <= 0 ? 'bad' : using ? 'good' : 'info';
        return {
          id: item.id,
          name: item.name,
          note: item.note,
          icon: { slot: tab, item },
          right: c <= 0 ? { text: 'BROKEN', tone, sub: 'mend at the shop (B)' } : { text: using ? 'IN USE' : 'ENTER to use', tone, sub: `condition ${conditionText(c)}` },
          act: (s) => (c <= 0 ? brokenNote(s, item) : equip(s, tab, item)),
        };
      });
  }
  if (tab === 'lure') {
    return LURES.filter((l) => !l.bait && state.owned.lure.includes(l.id)).map((item) => ({
      id: item.id,
      name: item.name,
      note: item.note,
      icon: { slot: 'lure', item },
      right: { text: state.equipped.lure === item.id ? 'ON HOOK' : 'ENTER to use', tone: state.equipped.lure === item.id ? 'good' : 'info', sub: 'never runs out' },
      act: (s) => equip(s, 'lure', item),
    }));
  }
  // Baits: every kind, with what is on hand. Empty ones say where more come from.
  return LURES.filter((l) => l.bait).map((item) => {
    const have = baitCount(state, item.id);
    const using = state.equipped.lure === item.id;
    const source = item.fromCreel ? 'cut one at the shop (B)' : 'buy at the shop (B)';
    return {
      id: item.id,
      name: item.name,
      note: item.note,
      icon: { slot: 'lure', item },
      right: { text: `${have} left`, tone: have ? (using ? 'good' : 'info') : 'muted', sub: using ? 'ON HOOK' : have ? 'ENTER to use' : source },
      act: (s) => {
        if (baitCount(s, item.id) <= 0) {
          say(s, `No ${item.name} left. ${item.fromCreel ? `Cut a ${SIZE_NAMES[item.fromCreel]} at the shop (B)` : 'Buy a pack at the shop (B)'}`, 2.6, 'bad');
          play('tick', 0.2);
          return 'none';
        }
        return equip(s, 'lure', item, ` (${baitCount(s, item.id)} left)`);
      },
    };
  });
}

function brokenNote(state, item) {
  say(state, `The ${item.name} is broken. Mend it at the shop workbench (B)`, 2.6, 'bad');
  play('tick', 0.2);
  return 'none';
}

export function actOnBagRow(state, i) {
  const row = bagRows(state)[i];
  return row ? row.act(state) : 'none';
}

export function moveBagCursor(state, delta) {
  const n = bagRows(state).length;
  if (n) state.bagCursor = (state.bagCursor + delta + n) % n;
}

export function switchBagTab(state, delta) {
  const i = BAG_TABS.indexOf(state.bagTab);
  state.bagTab = BAG_TABS[(i + delta + BAG_TABS.length) % BAG_TABS.length];
  state.bagCursor = 0;
}

/** Opens the bag on the tab of what is on the hook, so bait counts show first. */
export function openBag(state) {
  state.screen = 'bag';
  const lure = LURES.find((l) => l.id === state.equipped.lure);
  state.bagTab = lure?.bait ? 'bait' : state.bagTab ?? 'rod';
  state.bagCursor = 0;
}
