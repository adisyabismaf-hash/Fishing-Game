// The creel and the books: each landed fish weighed, measured and priced, today's catch tallied into
// what the day is worth, the journal of species found and records, and the end-of-day sale.

import { SPECIES_BY_ID, lengthFor } from './species.js';
import { SPOT_BY_ID } from './spots.js';
import { DAY } from './config.js';
import { saveGame } from './state.js';
import { rollWeather } from './weather.js';

/** Market price of a fish: its weight at the species' price, with a premium for a fish near its top weight. */
export function priceOf(species, kg) {
  const [lo, hi] = species.weight;
  const trophy = Math.max(0, (kg - lo) / (hi - lo));
  return Math.max(1, Math.round(kg * species.pricePerKg * (1 + trophy * trophy * 0.6) + 2));
}

export function landCatch(state, fish) {
  const species = fish.species;
  const entry = state.journal[species.id] ?? { count: 0, bestKg: 0 };
  const isNew = entry.count === 0;
  const isRecord = !isNew && fish.kg > entry.bestKg;
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, fish.kg);
  state.journal[species.id] = entry;
  const record = {
    speciesId: species.id,
    kg: fish.kg,
    cm: lengthFor(species, fish.kg),
    value: priceOf(species, fish.kg),
    minute: state.minute,
    spotId: state.spotId,
    sold: false,
  };
  state.today.push(record);
  state.lifetime.catches += 1;
  state.catchCard = { ...record, isNew, isRecord, shownAt: state.time };
  saveGame(state);
  return record;
}

export function catchCount(state) {
  return state.today.length;
}

/** What today's catch is worth at the market, sold or not. */
export function dayValue(state) {
  return state.today.reduce((sum, c) => sum + c.value, 0);
}

export function unsoldValue(state) {
  return state.today.filter((c) => !c.sold).reduce((sum, c) => sum + c.value, 0);
}

/** Sells every fish still in the creel; returns the coins made. */
export function sellCreel(state) {
  const coins = unsoldValue(state);
  for (const c of state.today) c.sold = true;
  state.coins += coins;
  state.lifetime.coins += coins;
  saveGame(state);
  return coins;
}

/** The day's summary for the ledger screen: lines per species, the best fish and the totals. */
export function daySummary(state) {
  const bySpecies = new Map();
  for (const c of state.today) {
    const row = bySpecies.get(c.speciesId) ?? { species: SPECIES_BY_ID[c.speciesId], count: 0, kg: 0, value: 0 };
    row.count += 1;
    row.kg += c.kg;
    row.value += c.value;
    bySpecies.set(c.speciesId, row);
  }
  const rows = [...bySpecies.values()].sort((a, b) => b.value - a.value);
  const best = state.today.reduce((top, c) => (!top || c.value > top.value ? c : top), null);
  const spots = [...new Set(state.today.map((c) => SPOT_BY_ID[c.spotId].name))];
  return {
    day: state.day,
    rows,
    best,
    spots,
    count: state.today.length,
    kg: state.today.reduce((s, c) => s + c.kg, 0),
    value: dayValue(state),
  };
}

/** Closes the books on the day and starts the next morning at the same dock. */
export function startNextDay(state) {
  state.lastDay = daySummary(state);
  state.today = [];
  state.day += 1;
  state.lifetime.days += 1;
  state.minute = DAY.start;
  state.weather = rollWeather(state.seed, state.day);
  saveGame(state);
}

export function speciesFound(state) {
  return Object.keys(state.journal).length;
}
