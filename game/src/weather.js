// The day's weather and the moon. Each morning rolls its sky from the save's seed and the day number,
// so a day always has the same weather however it is replayed: clear, cloudy or rain, and a moon that
// waxes and wanes over an eight-day cycle. Rain brings the aggressive hunters out all day; a bright
// moon on a dry night keeps the calm fish feeding after dark (species.js reads both).

import { createRng } from './rng.js';

export const MOON_CYCLE = 8;
const MOON_NAMES = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];

/** 0 (new, dark) .. 1 (full, bright) for the moon on `day`. */
export function moonLight(day) {
  const phase = ((day - 1 + 4) % MOON_CYCLE + MOON_CYCLE) % MOON_CYCLE;
  return 1 - Math.abs(phase - 4) / 4;
}

export function moonName(day) {
  return MOON_NAMES[((day - 1 + 4) % MOON_CYCLE + MOON_CYCLE) % MOON_CYCLE];
}

/** The weather for `day` under `seed`. */
export function rollWeather(seed, day) {
  const rng = createRng((seed * 7919 + day * 104729) % 2147483647 || 1);
  const r = rng.next();
  const sky = day === 1 ? 'clear' : r < 0.3 ? 'rain' : r < 0.55 ? 'cloudy' : 'clear';
  const moon = moonLight(day);
  return {
    sky,
    rain: sky === 'rain',
    moon,
    moonlit: sky !== 'rain' && moon >= 0.75,
  };
}

export function weatherLabel(w) {
  return w.rain ? 'Rain' : w.sky === 'cloudy' ? 'Cloudy' : 'Clear';
}

/** One line on what today's sky means for the fish. */
export function weatherTip(w, day) {
  if (w.rain) return 'Rain: the aggressive hunters are out all day';
  if (w.moonlit) return `${moonName(day)}: calm fish feed through the night`;
  if (w.sky === 'cloudy') return `Cloudy · ${moonName(day).toLowerCase()} tonight`;
  return `Clear · ${moonName(day).toLowerCase()} tonight`;
}
