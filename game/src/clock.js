// The day's clock: turns game minutes into a time label, a part of the day and the colours of the sky,
// the sun or moon and the light that tints the water.

const KEYS = [
  { at: 4 * 60, top: '#0b1026', bottom: '#2a2550', glow: '#3c3263', light: 0.25 },
  { at: 5 * 60 + 30, top: '#2b2f63', bottom: '#f09a6a', glow: '#ffb27a', light: 0.55 },
  { at: 7 * 60, top: '#5b8fd1', bottom: '#f7d49a', glow: '#ffe2a8', light: 0.85 },
  { at: 12 * 60, top: '#3f86d8', bottom: '#b8e0f5', glow: '#fff6d8', light: 1 },
  { at: 16 * 60 + 30, top: '#4a7fc8', bottom: '#f5d7a0', glow: '#ffe0a0', light: 0.92 },
  { at: 19 * 60, top: '#3b2f6b', bottom: '#ff8a5c', glow: '#ff9a62', light: 0.6 },
  { at: 20 * 60 + 15, top: '#141a3d', bottom: '#6b3f6e', glow: '#9a5b7a', light: 0.34 },
  { at: 22 * 60, top: '#070a1c', bottom: '#1b1d3e', glow: '#2b2d5a', light: 0.2 },
];

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mixColour(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** The sky's colours and light at `minute`, blended between the nearest key times. */
export function skyAt(minute) {
  let i = 0;
  while (i < KEYS.length - 2 && minute > KEYS[i + 1].at) i += 1;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = Math.max(0, Math.min(1, (minute - a.at) / (b.at - a.at)));
  return {
    top: mixColour(a.top, b.top, t),
    bottom: mixColour(a.bottom, b.bottom, t),
    glow: mixColour(a.glow, b.glow, t),
    light: a.light + (b.light - a.light) * t,
  };
}

/** Where the sun (by day) or moon (by night) hangs, as 0..1 across the sky, and how high. */
export function celestialAt(minute) {
  const sunUp = 5 * 60 + 20;
  const sunDown = 20 * 60;
  if (minute >= sunUp && minute <= sunDown) {
    const t = (minute - sunUp) / (sunDown - sunUp);
    return { body: 'sun', x: 0.08 + 0.84 * t, height: Math.sin(Math.PI * t) };
  }
  const night = minute > sunDown ? (minute - sunDown) / 240 : 0.9 + (minute / sunUp) * 0.1;
  return { body: 'moon', x: 0.15 + 0.5 * Math.min(1, night), height: 0.35 + 0.4 * Math.sin(Math.PI * Math.min(1, night)) };
}

export function partOfDay(minute) {
  if (minute < 7 * 60) return 'Dawn';
  if (minute < 11 * 60) return 'Morning';
  if (minute < 14 * 60) return 'Midday';
  if (minute < 17 * 60 + 30) return 'Afternoon';
  if (minute < 20 * 60) return 'Dusk';
  return 'Night';
}

export function clockLabel(minute) {
  const h = Math.floor(minute / 60) % 24;
  const m = Math.floor(minute % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
