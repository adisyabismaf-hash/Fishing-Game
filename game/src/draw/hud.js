// The heads-up display, kept in the sky band so the water stays clear: the clock and spot card, the
// catch counter and what the day is worth, the cast power meter, the bite alarm over the float, the
// fight panel (line tension against the line's limit, the fish's strength, which way it runs) and
// the hint strip with the keys for the current moment. The clock card also shows today's weather and
// the wear on the rod and line, with what is on the hook.

import { VIEW, WATERLINE, BOAT } from '../config.js';
import { clockLabel, partOfDay } from '../clock.js';
import { SPOT_BY_ID, SPOTS } from '../spots.js';
import { gearItem } from '../gear.js';
import { lineHolds } from '../fight.js';
import { catchCount, dayValue } from '../ledger.js';
import { isMuted } from '../audio.js';
import { conditionOf, baitCount } from '../state.js';
import { weatherLabel, moonName } from '../weather.js';

export const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';

/**
 * fillText that never runs past `maxWidth`: a line too long for its box is drawn in a smaller size of
 * the same font. Fonts differ by system (Windows draws Trebuchet and Georgia wider than most), so every
 * line that sits in a box goes through here. Returns the width drawn.
 */
export function fitText(ctx, text, x, y, maxWidth) {
  const width = ctx.measureText(text).width;
  if (width <= maxWidth) {
    ctx.fillText(text, x, y);
    return width;
  }
  const font = ctx.font;
  const match = font.match(/(\d+(?:\.\d+)?)px/);
  if (match) {
    const size = Math.max(8, Math.floor(Number(match[1]) * (maxWidth / width) * 10) / 10);
    ctx.font = font.replace(match[0], `${size}px`);
  }
  ctx.fillText(text, x, y, maxWidth);
  ctx.font = font;
  return maxWidth;
}

export function panel(ctx, x, y, w, h, alpha = 0.72, radius = 10) {
  ctx.fillStyle = `rgba(14, 20, 32, ${alpha})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 236, 190, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function coin(ctx, x, y, r = 7) {
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a8761c';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#a8761c';
  ctx.font = `bold ${Math.round(r * 1.3)}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('c', x, y + r * 0.45);
  ctx.textAlign = 'left';
}

export function drawHud(ctx, state) {
  drawClockCard(ctx, state);
  drawCatchCard(ctx, state);
  drawSpotTabs(ctx, state);
  if (state.phase === 'charging') drawPowerMeter(ctx, state);
  if (state.phase === 'bite') drawBiteAlarm(ctx, state);
  if (state.hooked) drawFightPanel(ctx, state);
  drawHints(ctx, state);
  drawMessage(ctx, state);
}

function drawClockCard(ctx, state) {
  const spot = SPOT_BY_ID[state.spotId];
  panel(ctx, 14, 12, 248, 128);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = `bold 26px ${FONT}`;
  const timeW = ctx.measureText(clockLabel(state.minute)).width;
  ctx.fillText(clockLabel(state.minute), 28, 44);
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = '#d8dde6';
  fitText(ctx, `${partOfDay(state.minute)} · Day ${state.day}`, 38 + timeW, 42, 212 - timeW);
  ctx.fillStyle = '#9fd3c7';
  ctx.font = `13px ${FONT}`;
  fitText(ctx, `${spot.name} · ${spot.depthMetres} m deep`, 28, 66, 222);

  // Today's sky and what it does to the fish.
  const w = state.weather;
  if (w) {
    drawWeatherIcon(ctx, w, 36, 84);
    ctx.fillStyle = w.rain ? '#9fc3ff' : w.moonlit ? '#e8ecff' : '#c9d3df';
    ctx.font = `bold 12px ${FONT}`;
    const tip = w.rain ? 'Rain · hunters out all day' : `${weatherLabel(w)} · ${moonName(state.day)}${w.moonlit ? ' · night bite' : ''}`;
    fitText(ctx, tip, 52, 88, 198);
  }

  // Rod, line and what is on the hook, with wear.
  const rod = gearItem('rod', state.equipped.rod);
  const line = gearItem('line', state.equipped.line);
  const lure = gearItem('lure', state.equipped.lure);
  const rc = conditionOf(state, 'rod', rod.id);
  const lc = conditionOf(state, 'line', line.id);
  const tone = (c) => (c <= 0 ? '#ff7a5c' : c < 0.5 ? '#ffd36b' : '#9fd3c7');
  ctx.font = `12px ${FONT}`;
  let x = 28;
  const part = (text, colour) => {
    ctx.fillStyle = colour;
    ctx.fillText(text, x, 110);
    x += ctx.measureText(text).width + 8;
  };
  part(`Rod ${rc <= 0 ? 'BROKEN' : `${Math.round(rc * 100)}%`}`, tone(rc));
  part(`Line ${lc <= 0 ? 'SNAPPED' : `${Math.round(lc * 100)}%`}`, tone(lc));
  ctx.fillStyle = '#ffe9b8';
  fitText(ctx, `On the hook: ${lure.bait ? `${lure.name} ×${baitCount(state, lure.id)}` : lure.name}`, 28, 128, 222);
}

/** A tiny sun, cloud, rain cloud or moon for the clock card. */
function drawWeatherIcon(ctx, w, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (w.rain || w.sky === 'cloudy') {
    ctx.fillStyle = w.rain ? '#8a96a8' : '#d8dee8';
    ctx.beginPath();
    ctx.arc(-4, 0, 5, 0, Math.PI * 2);
    ctx.arc(3, -2, 6, 0, Math.PI * 2);
    ctx.arc(8, 1, 4, 0, Math.PI * 2);
    ctx.fill();
    if (w.rain) {
      ctx.strokeStyle = '#9fc3ff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const dx of [-4, 1, 6]) {
        ctx.moveTo(dx, 6);
        ctx.lineTo(dx - 2, 11);
      }
      ctx.stroke();
    }
  } else if (w.moonlit) {
    ctx.fillStyle = '#eef0ff';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#ffd36b';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd36b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.moveTo(Math.cos(a) * 7, Math.sin(a) * 7);
      ctx.lineTo(Math.cos(a) * 9.5, Math.sin(a) * 9.5);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawCatchCard(ctx, state) {
  const x = VIEW.width - 300;
  panel(ctx, x, 12, 286, 66);
  ctx.fillStyle = '#9aa7b8';
  ctx.font = `bold 11px ${FONT}`;
  ctx.fillText('CATCH TODAY', x + 16, 32);
  ctx.fillText("DAY'S WORTH", x + 118, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText(String(catchCount(state)), x + 16, 66);
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillStyle = '#c9d3df';
  ctx.font = `bold 30px ${FONT}`;
  const countW = ctx.measureText(String(catchCount(state))).width;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('fish', x + 22 + countW, 66);
  coin(ctx, x + 126, 56, 8);
  ctx.fillStyle = '#ffd36b';
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText(String(dayValue(state)), x + 140, 65);
  ctx.fillStyle = '#9aa7b8';
  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText(`purse ${state.coins}`, x + 274, 64);
  ctx.textAlign = 'left';
}

function drawSpotTabs(ctx, state) {
  const x0 = 280;
  SPOTS.forEach((spot, i) => {
    const x = x0 + i * 156;
    const here = spot.id === state.spotId;
    panel(ctx, x, 14, 150, 26, here ? 0.85 : 0.45, 13);
    ctx.fillStyle = here ? '#ffe9b8' : '#aab4c2';
    ctx.font = `${here ? 'bold ' : ''}12px ${FONT}`;
    fitText(ctx, `${spot.key} ${spot.name}`, x + 10, 32, 132);
  });
}

function drawPowerMeter(ctx, state) {
  const x = BOAT.x - 150;
  const y = 176;
  const h = 150;
  panel(ctx, x - 8, y - 26, 40, h + 40, 0.65);
  ctx.fillStyle = '#9aa7b8';
  ctx.font = `bold 10px ${FONT}`;
  ctx.fillText('CAST', x - 2, y - 10);
  const grad = ctx.createLinearGradient(0, y + h, 0, y);
  grad.addColorStop(0, '#4fb3a9');
  grad.addColorStop(0.7, '#f2c14e');
  grad.addColorStop(1, '#e8553f');
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(x, y, 24, h);
  ctx.fillStyle = grad;
  const fill = h * state.cast.power;
  ctx.fillRect(x, y + h - fill, 24, fill);
  ctx.strokeStyle = '#fff';
  ctx.strokeRect(x, y, 24, h);
}

function drawBiteAlarm(ctx, state) {
  const lure = state.lure;
  if (!lure) return;
  const pulse = 1 + Math.sin(state.time * 18) * 0.12;
  ctx.save();
  ctx.translate(lure.x, WATERLINE - 52);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ffdf5e';
  ctx.strokeStyle = '#5a2a10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5a2a10';
  ctx.font = `bold 28px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, 10);
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('STRIKE!', lure.x, WATERLINE - 82);
  ctx.textAlign = 'left';
}

function drawFightPanel(ctx, state) {
  const h = state.hooked;
  const line = gearItem('line', state.equipped.line);
  const x = 470;
  const y = 92;
  const w = 340;
  panel(ctx, x, y, w, 108, 0.78);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = `bold 14px ${FONT}`;
  const onW = ctx.measureText('FISH ON!').width;
  ctx.fillText('FISH ON!', x + 14, y + 22);
  ctx.fillStyle = '#9aa7b8';
  ctx.font = `12px ${FONT}`;
  fitText(ctx, `${(h.distance / 18).toFixed(1)} m out · ${line.name} holds ${lineHolds(state).toFixed(1)} kg`, x + 24 + onW, y + 22, w - 38 - onW);

  // Tension bar with its safe, risky and snapping zones.
  const bx = x + 14;
  const by = y + 34;
  const bw = w - 28;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(bx, by, bw, 18);
  const zones = [[0, 0.12, '#55606e'], [0.12, 0.7, '#3f9c74'], [0.7, 0.9, '#d9a63a'], [0.9, 1, '#d2533c']];
  for (const [a, b, c] of zones) {
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(bx + bw * a, by, bw * (b - a), 18);
  }
  ctx.globalAlpha = 1;
  const k = Math.min(1, h.tension / 1.1);
  ctx.fillStyle = h.tension > 1 ? '#ff5a3c' : h.tension > 0.75 ? '#f2c14e' : '#7fe0b0';
  ctx.fillRect(bx, by + 4, bw * k, 10);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.strokeRect(bx, by, bw, 18);
  ctx.fillStyle = '#fff';
  ctx.font = `bold 10px ${FONT}`;
  ctx.fillText('LINE TENSION', bx + 4, by + 13);

  // The fish's remaining fight.
  const sy = by + 28;
  ctx.fillStyle = '#9aa7b8';
  ctx.font = `bold 10px ${FONT}`;
  fitText(ctx, 'FISH STRENGTH', bx, sy + 9, 84);
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(bx + 92, sy, 140, 10);
  ctx.fillStyle = '#e07a5f';
  ctx.fillRect(bx + 92, sy, 140 * (h.stamina / h.staminaMax), 10);
  // The fish's weight against what the line is rated for.
  const load = h.fish.kg / lineHolds(state);
  ctx.fillStyle = load > 0.8 ? '#ff8a5c' : load > 0.4 ? '#ffd36b' : '#c9d3df';
  fitText(ctx, load > 0.8 ? 'TOO HEAVY FOR LINE?' : load > 0.4 ? 'HEAVY FISH' : 'LIGHT FISH', bx + 240, sy + 9, bw - 240);

  // The run: which way it bolts and which way to lean.
  const ry = sy + 26;
  if (h.surge > 0) {
    const flash = Math.sin(state.time * 16) > 0;
    ctx.fillStyle = flash ? '#ff8a5c' : '#ffd36b';
    ctx.font = `bold 13px ${FONT}`;
    const away = h.side > 0;
    fitText(ctx, away ? 'RUNNING OUT ▶  ease off, lean back ◀ A' : '◀ DIVING UNDER  ease off, lean out D ▶', bx, ry, bw);
  } else {
    ctx.fillStyle = '#7fe0b0';
    ctx.font = `bold 13px ${FONT}`;
    fitText(ctx, 'Tiring... reel it in (hold Space / mouse)', bx, ry, bw);
  }
}

function drawHints(ctx, state) {
  if (state.screen !== 'fish') return;
  const hints = {
    idle: 'Hold SPACE or mouse to charge, release to cast · 1-4 travel · B shop · I bag · J journal · H home',
    charging: 'Release to cast · a fuller meter flies farther (better rods reach the far water)',
    flying: '',
    sinking: 'W / S or wheel to raise or drop the lure · watch the float',
    waiting: 'Wait for the float to plunge, then strike · hold to reel the lure in · W / S depth',
    bite: 'STRIKE NOW: press SPACE or click',
    fighting: 'Hold to reel · let go when it runs · A / D lean the rod against the run',
    landed: 'Click or SPACE to put it in the creel',
    travel: 'Rowing...',
  };
  const text = hints[state.phase] ?? '';
  if (!text) return;
  ctx.font = `13px ${FONT}`;
  const w = ctx.measureText(text).width + 28;
  panel(ctx, (VIEW.width - w) / 2, VIEW.height - 34, w, 24, 0.6, 12);
  ctx.fillStyle = state.phase === 'bite' ? '#ffdf5e' : '#dfe6ef';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW.width / 2, VIEW.height - 17);
  ctx.textAlign = 'left';
  if (isMuted()) {
    ctx.fillStyle = '#9aa7b8';
    ctx.fillText('muted (M)', 16, VIEW.height - 17);
  }
}

function drawMessage(ctx, state) {
  if (!state.message) return;
  const m = state.message;
  const fade = Math.min(1, (m.until - state.time) * 2);
  ctx.globalAlpha = Math.max(0, fade);
  ctx.font = `bold 17px ${FONT}`;
  const w = ctx.measureText(m.text).width + 36;
  panel(ctx, (VIEW.width - w) / 2, 214, w, 34, 0.78, 17);
  ctx.fillStyle = m.tone === 'bad' ? '#ffb199' : m.tone === 'good' ? '#a6f0c6' : '#fff2d6';
  ctx.textAlign = 'center';
  ctx.fillText(m.text, VIEW.width / 2, 237);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}
