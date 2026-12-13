// The sky above the waterline: its colour for the hour, the sun or moon with its glow, stars after
// dusk, drifting clouds, gulls, and the far shore of whichever spot the boat is anchored at.

import { VIEW, WATERLINE } from '../config.js';
import { skyAt, celestialAt, mixColour } from '../clock.js';

export function drawSky(ctx, state) {
  const sky = skyAt(state.minute);
  const grad = ctx.createLinearGradient(0, 0, 0, WATERLINE);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(1, sky.bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, WATERLINE);

  drawStars(ctx, 1 - sky.light * 1.4, state.time);
  drawCelestial(ctx, state.minute, sky);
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

function drawCelestial(ctx, minute, sky) {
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
  const tint = mixColour('#ffffff', sky.glow, 0.45);
  ctx.fillStyle = tint;
  for (let i = 0; i < 6; i += 1) {
    const span = VIEW.width + 400;
    const x = ((i * 290 + state.time * (6 + i * 1.5)) % span) - 200;
    const y = 40 + (i % 3) * 38 + (i * 13) % 20;
    ctx.globalAlpha = 0.18 + 0.4 * sky.light * (i % 2 ? 0.7 : 1);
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
  if (sky.light < 0.45) return;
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
