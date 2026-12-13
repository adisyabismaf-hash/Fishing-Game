// The sky above the waterline: its colour for the hour, the sun or moon with its glow, stars after
// dusk, drifting clouds, gulls, and the far shore of whichever spot the boat is anchored at.

import { VIEW, WATERLINE } from '../config.js';
import { skyAt, celestialAt, mixColour } from '../clock.js';
import { isNight } from '../species.js';

/** The sky's colours under today's weather: rain greys it and dims it, cloud a little. */
export function weatherSky(state) {
  const sky = skyAt(state.minute);
  const w = state.weather;
  const grey = w?.rain ? 0.55 : w?.sky === 'cloudy' ? 0.25 : 0;
  if (!grey) return sky;
  return {
    top: mixColour(sky.top, '#4a5260', grey),
    bottom: mixColour(sky.bottom, '#7a828c', grey),
    glow: mixColour(sky.glow, '#9aa2ac', grey),
    light: sky.light * (1 - grey * 0.4),
  };
}

export function drawSky(ctx, state) {
  const sky = weatherSky(state);
  const grad = ctx.createLinearGradient(0, 0, 0, WATERLINE);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(1, sky.bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, WATERLINE);

  const covered = state.weather?.rain ? 0.15 : state.weather?.sky === 'cloudy' ? 0.6 : 1;
  drawStars(ctx, (1 - sky.light * 1.4) * covered, state.time);
  ctx.globalAlpha = state.weather?.rain ? 0.35 : 1;
  drawCelestial(ctx, state.minute, sky, state.weather?.moon ?? 1);
  ctx.globalAlpha = 1;
  drawClouds(ctx, state, sky);
  drawShore(ctx, state, sky);
  drawGulls(ctx, state, sky);
}

function drawStars(ctx, alpha, time) {
  if (alpha <= 0) return;
  let s = 99;
  for (let i = 0; i < 90; i += 1) {
    s = (s * 9301 + 49297) % 233280;
    const x = (s / 233280) * VIEW.width;
    s = (s * 9301 + 49297) % 233280;
    const y = (s / 233280) * WATERLINE * 0.75;
    const twinkle = 0.6 + 0.4 * Math.sin(time * 2 + i);
    ctx.fillStyle = `rgba(255,255,240,${(alpha * twinkle).toFixed(3)})`;
    ctx.fillRect(x, y, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
  }
}

function drawCelestial(ctx, minute, sky, moonLit = 1) {
  const c = celestialAt(minute);
  const x = c.x * VIEW.width;
  const y = WATERLINE - 30 - c.height * (WATERLINE - 90);
  const r = c.body === 'sun' ? 30 : 20;
  const glow = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 5);
  glow.addColorStop(0, c.body === 'sun' ? sky.glow + 'cc' : 'rgba(220,225,255,0.35)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
  ctx.fillStyle = c.body === 'sun' ? mixColour('#fff4d6', sky.glow, 0.4) : '#eef0ff';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (c.body === 'moon' && moonLit < 0.98) {
    // The dark part of the moon for its phase: a shadow disc slid across it.
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r + 0.5, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = sky.top;
    ctx.beginPath();
    ctx.arc(x + r * 2 * moonLit, y, r + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (c.body === 'moon') {
    ctx.fillStyle = 'rgba(160,170,210,0.45)';
    for (const [dx, dy, rr] of [[-6, -4, 4], [5, 6, 3], [7, -7, 2]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, rr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawClouds(ctx, state, sky) {
  const w = state.weather;
  const tint = w?.rain ? mixColour('#6a717c', sky.glow, 0.2) : mixColour('#ffffff', sky.glow, 0.45);
  const count = w?.rain ? 11 : w?.sky === 'cloudy' ? 9 : 6;
  ctx.fillStyle = tint;
  for (let i = 0; i < count; i += 1) {
    const span = VIEW.width + 400;
    const x = ((i * 290 + state.time * (6 + i * 1.5)) % span) - 200;
    const y = 40 + (i % 3) * 38 + (i * 13) % 20;
    ctx.globalAlpha = w?.rain ? 0.75 : 0.18 + 0.4 * sky.light * (i % 2 ? 0.7 : 1) + (w?.sky === 'cloudy' ? 0.2 : 0);
    for (const [dx, dy, rx, ry] of [[0, 0, 60, 16], [40, -8, 44, 18], [-38, 4, 40, 12], [80, 4, 30, 10]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, y + dy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

/** The far shore: rolling hills and the village for the shallows, rocky islets for the kelp, open sea and a lighthouse for the trench. */
function drawShore(ctx, state, sky) {
  const far = mixColour(sky.bottom, '#1b2a3a', 0.55);
  const near = mixColour(sky.bottom, '#0f1a22', 0.75);
  const base = WATERLINE;
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(0, base);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, base - 34 - Math.sin(x * 0.006 + 1) * 18 - Math.sin(x * 0.017) * 8);
  }
  ctx.lineTo(VIEW.width, base);
  ctx.fill();

  ctx.fillStyle = near;
  if (state.spotId === 'reeds') {
    ctx.beginPath();
    ctx.moveTo(560, base);
    ctx.quadraticCurveTo(760, base - 90, 980, base - 46);
    ctx.quadraticCurveTo(1120, base - 70, 1280, base - 40);
    ctx.lineTo(1280, base);
    ctx.fill();
    // Brinewick village: a row of cottages with lit windows after dusk.
    for (let i = 0; i < 6; i += 1) {
      const hx = 760 + i * 42;
      const hy = base - 70 + Math.abs(i - 2.5) * 6;
      ctx.fillStyle = near;
      ctx.fillRect(hx, hy, 30, 22);
      ctx.beginPath();
      ctx.moveTo(hx - 4, hy);
      ctx.lineTo(hx + 15, hy - 14);
      ctx.lineTo(hx + 34, hy);
      ctx.fill();
      if (sky.light < 0.7) {
        ctx.fillStyle = `rgba(255,200,110,${(0.9 - sky.light).toFixed(2)})`;
        ctx.fillRect(hx + 11, hy + 7, 7, 7);
      }
    }
  } else if (state.spotId === 'kelp') {
    for (const [x, w, h] of [[640, 120, 50], [900, 70, 34], [1130, 160, 64]]) {
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.lineTo(x + w * 0.2, base - h * 0.8);
      ctx.lineTo(x + w * 0.45, base - h);
      ctx.lineTo(x + w * 0.7, base - h * 0.7);
      ctx.lineTo(x + w, base);
      ctx.fill();
    }
  } else if (state.spotId === 'oxbow') {
    // Jungle bank on both sides: round crowns, a few tall emergent trees.
    ctx.beginPath();
    ctx.moveTo(0, base);
    for (let x = 0; x <= VIEW.width; x += 30) {
      const bank = x < 420 || x > 860 ? 1 : 0.35;
      ctx.lineTo(x, base - bank * (70 + Math.abs(Math.sin(x * 0.045)) * 34 + Math.sin(x * 0.013) * 14));
    }
    ctx.lineTo(VIEW.width, base);
    ctx.fill();
    for (const [x, h] of [[120, 150], [330, 128], [980, 160], [1190, 136]]) {
      ctx.fillRect(x - 3, base - h, 6, h - 60);
      ctx.beginPath();
      ctx.ellipse(x, base - h, 34, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(1040, base);
    ctx.lineTo(1080, base - 70);
    ctx.lineTo(1200, base - 84);
    ctx.lineTo(1280, base - 60);
    ctx.lineTo(1280, base);
    ctx.fill();
    // The Trench light, with its slow beam after dark.
    ctx.fillStyle = '#e8e2d2';
    ctx.fillRect(1146, base - 132, 14, 50);
    ctx.fillStyle = '#b8452f';
    ctx.fillRect(1146, base - 118, 14, 8);
    ctx.fillRect(1146, base - 100, 14, 8);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(1148, base - 140, 10, 8);
    if (sky.light < 0.75) {
      const a = Math.sin(state.time * 0.8);
      ctx.fillStyle = `rgba(255,240,180,${(0.22 * (0.8 - sky.light) * 2).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(1153, base - 136);
      ctx.lineTo(1153 - 520 * Math.abs(a) * Math.sign(a || 1), base - 160);
      ctx.lineTo(1153 - 520 * Math.abs(a) * Math.sign(a || 1), base - 110);
      ctx.fill();
    }
  }
}

function drawGulls(ctx, state, sky) {
  if (sky.light < 0.45 || state.weather?.rain) return;
  ctx.strokeStyle = 'rgba(30,35,50,0.7)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i += 1) {
    const x = ((state.time * (24 + i * 6) + i * 420) % (VIEW.width + 200)) - 100;
    const y = 70 + i * 26 + Math.sin(state.time * 0.8 + i) * 8;
    const flap = Math.sin(state.time * 6 + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(x - 9, y - flap);
    ctx.quadraticCurveTo(x - 4, y - 4, x, y);
    ctx.quadraticCurveTo(x + 4, y - 4, x + 9, y - flap);
    ctx.stroke();
  }
}

/** Rain over the whole frame: slanting streaks and rings popping on the surface. */
export function drawRain(ctx, state) {
  if (!state.weather?.rain) return;
  ctx.strokeStyle = 'rgba(210,222,236,0.38)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  let s = 17;
  for (let i = 0; i < 160; i += 1) {
    s = (s * 9301 + 49297) % 233280;
    const x0 = (s / 233280) * (VIEW.width + 200);
    s = (s * 9301 + 49297) % 233280;
    const fall = ((s / 233280) * VIEW.height + state.time * 620) % (VIEW.height + 40);
    const x = (x0 - fall * 0.22) % (VIEW.width + 200);
    ctx.moveTo(x, fall - 40);
    ctx.lineTo(x - 4, fall - 22);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(230,240,250,0.35)';
  for (let i = 0; i < 18; i += 1) {
    const k = (state.time * 1.7 + i * 0.37) % 1;
    const x = (i * 211 + Math.floor(state.time * 1.7 + i * 0.37) * 397) % VIEW.width;
    ctx.beginPath();
    ctx.ellipse(x, WATERLINE + 3, 3 + k * 14, 1 + k * 2.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** On a bright moonlit night, a silver path on the water under the moon. */
export function drawMoonPath(ctx, state) {
  const w = state.weather;
  if (!w?.moonlit || !isNight(state.minute)) return;
  const c = celestialAt(state.minute);
  if (c.body !== 'moon') return;
  const x = c.x * VIEW.width;
  ctx.fillStyle = `rgba(225,232,255,${(0.35 * w.moon).toFixed(3)})`;
  for (let i = 0; i < 14; i += 1) {
    const y = WATERLINE + 4 + i * 4;
    const span = 14 + i * 6 + Math.sin(state.time * 2 + i) * 5;
    ctx.fillRect(x - span / 2 + Math.sin(state.time * 1.3 + i * 1.7) * 6, y, span, 1.5);
  }
}
