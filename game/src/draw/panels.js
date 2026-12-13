// The screens drawn over the scene: the title, the catch card (the fish on a hanging spring scale
// with its weight, length and price), the dock shop, the species journal, the day's ledger and the
// fade while rowing between spots. Layout functions are shared with session.js for mouse clicks.

import { VIEW } from '../config.js';
import { SPECIES, SPECIES_BY_ID } from '../species.js';
import { SPOT_BY_ID } from '../spots.js';
import { SHELVES, SHELF_NAMES, shelfRows } from '../shop.js';
import { BAG_TABS, BAG_NAMES, bagRows } from '../inventory.js';
import { LURES, gearItem } from '../gear.js';
import { conditionOf, baitCount } from '../state.js';
import { daySummary, unsoldValue, speciesFound } from '../ledger.js';
import { clockLabel } from '../clock.js';
import { rollWeather, weatherTip } from '../weather.js';
import { drawFish, fishLength } from './fish.js';
import { panel, coin, fitText, FONT, SERIF } from './hud.js';

function dim(ctx, alpha = 0.55) {
  ctx.fillStyle = `rgba(5, 8, 16, ${alpha})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function paper(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#efe4c8';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#b79c66';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + 8, y + 8, w - 16, h - 16, 8);
  ctx.stroke();
}

// ---- title ----

export function drawTitle(ctx, state) {
  dim(ctx, 0.25);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.font = `bold 84px ${SERIF}`;
  ctx.fillText('Brinewick Cove', VIEW.width / 2 + 4, 158);
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText('Brinewick Cove', VIEW.width / 2, 154);
  ctx.font = `italic 22px ${SERIF}`;
  ctx.fillStyle = '#f6f0e0';
  ctx.fillText('a fishing day on a small boat, from first light to the lantern hour', VIEW.width / 2, 194);
  const pulse = 0.6 + 0.4 * Math.sin(state.time * 3);
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillStyle = `rgba(255,255,255,${pulse.toFixed(2)})`;
  ctx.fillText('Press ENTER or click to row out', VIEW.width / 2, 250);
  ctx.font = `14px ${FONT}`;
  ctx.fillStyle = '#c9d3df';
  ctx.fillText('N starts a fresh save · M mutes the sound', VIEW.width / 2, 276);
  ctx.textAlign = 'left';
}

// ---- catch card ----

export function drawCatchCardPanel(ctx, state) {
  const card = state.catchCard;
  if (!card) return;
  const species = SPECIES_BY_ID[card.speciesId];
  const age = state.time - card.shownAt;
  const drop = Math.min(1, age / 0.45);
  const settle = Math.sin(Math.min(1, age / 1.2) * Math.PI * 3) * (1 - Math.min(1, age / 1.2)) * 10;

  dim(ctx, 0.35);
  const w = 600;
  const h = 500;
  const x = (VIEW.width - w) / 2;
  const y = 36 - (1 - drop) * 300;
  paper(ctx, x, y, w, h);

  ctx.fillStyle = '#6b4d22';
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText(`LANDED · ${clockLabel(card.minute)} · ${SPOT_BY_ID[card.spotId].name.toUpperCase()}`, x + 28, y + 38);
  ctx.fillStyle = '#2b2116';
  ctx.font = `bold 34px ${SERIF}`;
  fitText(ctx, species.name, x + 28, y + 78, w - 56);
  ctx.font = `italic 15px ${SERIF}`;
  ctx.fillStyle = '#5a4a32';
  fitText(ctx, species.note, x + 28, y + 102, w - 56);

  // The spring scale: a hook, a spring stretched by the weight and a dial needle.
  const sx = x + 170;
  const sy = y + 116;
  const stretch = Math.min(44, 10 + card.kg * 2.4) + settle;
  ctx.strokeStyle = '#7b7f86';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx, sy + 10);
  ctx.stroke();
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath();
  ctx.arc(sx, sy + 34, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a4e55';
  ctx.stroke();
  const needle = -Math.PI / 2 + Math.min(1, card.kg / 25) * Math.PI * 1.6 + settle * 0.02;
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx, sy + 34);
  ctx.lineTo(sx + Math.cos(needle) * 18, sy + 34 + Math.sin(needle) * 18);
  ctx.stroke();
  ctx.strokeStyle = '#7b7f86';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 12; i += 1) {
    const yy = sy + 58 + (stretch * i) / 12;
    ctx.lineTo(sx + (i % 2 ? 7 : -7), yy);
  }
  ctx.stroke();
  const hookY = sy + 58 + stretch;
  ctx.beginPath();
  ctx.arc(sx, hookY + 6, 6, -Math.PI / 2, Math.PI * 0.9);
  ctx.stroke();
  // Hung by the jaw, head up, sized to fit the card whatever the fish.
  const zoom = Math.min(2.4, 205 / fishLength(species, card.kg));
  const L = fishLength(species, card.kg, zoom);
  drawFish(ctx, species, card.kg, sx, hookY + 8 + L * 0.5, 1, age * 3, { zoom, tilt: -Math.PI / 2 + settle * 0.01, shadow: true });

  // The figures.
  const fx = x + 330;
  const rows = [
    ['WEIGHT', `${card.kg.toFixed(2)} kg`],
    ['LENGTH', `${card.cm} cm`],
    ['MARKET', `${card.value}`],
  ];
  rows.forEach(([label, value], i) => {
    ctx.fillStyle = '#8a6d3b';
    ctx.font = `bold 12px ${FONT}`;
    ctx.fillText(label, fx, y + 150 + i * 62);
    ctx.fillStyle = '#2b2116';
    ctx.font = `bold 32px ${SERIF}`;
    const tx = label === 'MARKET' ? fx + 24 : fx;
    ctx.fillText(value, tx, y + 184 + i * 62);
    if (label === 'MARKET') coin(ctx, fx + 9, y + 173 + i * 62, 9);
  });
  if (card.isNew || card.isRecord) {
    ctx.save();
    ctx.translate(x + w - 120, y + h - 110);
    ctx.rotate(-0.18);
    ctx.strokeStyle = '#b8452f';
    ctx.fillStyle = '#b8452f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-64, -20, 128, 40, 6);
    ctx.stroke();
    ctx.font = `bold 16px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(card.isNew ? 'NEW SPECIES' : 'NEW RECORD', 0, 6);
    ctx.restore();
  }
  ctx.fillStyle = '#6b5a3e';
  ctx.font = `13px ${FONT}`;
  ctx.fillText(`Fish #${state.today.length} today · creel worth ${state.today.reduce((s, c) => s + c.value, 0)}`, x + 330, y + h - 28);
}

// ---- shop ----

export function shopLayout(state) {
  const x = 150;
  const y = 70;
  const rows = shelfRows(state);
  // Rows share the shelf's height: roomy for a short shelf, tighter for a long one.
  const step = Math.min(78, Math.floor(392 / Math.max(1, rows.length)));
  const tabs = SHELVES.map((_, i) => ({ x: x + 30 + i * 124, y: y + 82, w: 118, h: 34 }));
  const items = rows.map((_, i) => ({ x: x + 30, y: y + 128 + i * step, w: 610, h: step - 6 }));
  return {
    x, y, w: 980, h: 560,
    tabs,
    items,
    sell: { x: x + 680, y: y + 430, w: 260, h: 48 },
    close: { x: x + 900, y: y + 24, w: 52, h: 34 },
  };
}

const TONES = { good: '#3a7d4f', info: '#3a5d5c', muted: '#8a7a5e', bad: '#b8452f' };

/** One list of shop-shaped rows: icon, name and note on the left, price or status on the right. */
function drawRows(ctx, state, rows, boxes, cursor) {
  rows.forEach((row, i) => {
    const r = boxes[i];
    const selected = i === cursor;
    const compact = r.h < 64;
    ctx.fillStyle = selected ? 'rgba(58, 93, 92, 0.18)' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#3a5d5c';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    drawGearIcon(ctx, row.icon.slot, row.icon.item, r.x + 42, r.y + r.h / 2, compact ? 0.8 : 1);
    ctx.fillStyle = '#2b2116';
    ctx.font = `bold ${compact ? 17 : 20}px ${SERIF}`;
    fitText(ctx, row.name, r.x + 88, r.y + r.h * 0.44, r.w - 290);
    ctx.fillStyle = '#5a4a32';
    ctx.font = `${compact ? 13 : 14}px ${FONT}`;
    fitText(ctx, row.note, r.x + 88, r.y + r.h * 0.44 + (compact ? 19 : 23), r.w - 290);
    ctx.textAlign = 'right';
    const rx = r.x + r.w - 18;
    const mid = r.y + r.h / 2 + (row.right.sub ? -4 : 6);
    if (row.right.price != null) {
      const price = String(row.right.price);
      ctx.fillStyle = state.coins >= row.right.price ? '#2b2116' : '#b8452f';
      ctx.font = `bold 22px ${SERIF}`;
      ctx.fillText(price, rx, mid + 2);
      coin(ctx, rx - 12 - ctx.measureText(price).width, mid - 6, 8);
    } else {
      ctx.fillStyle = TONES[row.right.tone] ?? TONES.info;
      ctx.font = `bold 14px ${FONT}`;
      fitText(ctx, row.right.text, rx, mid, 160);
    }
    if (row.right.sub) {
      ctx.fillStyle = '#7a6a4e';
      ctx.font = `12px ${FONT}`;
      fitText(ctx, row.right.sub, rx, mid + 18, 170);
    }
    ctx.textAlign = 'left';
  });
}

export function drawShop(ctx, state) {
  const L = shopLayout(state);
  dim(ctx, 0.5);
  paper(ctx, L.x, L.y, L.w, L.h);
  ctx.fillStyle = '#2b2116';
  ctx.font = `bold 34px ${SERIF}`;
  ctx.fillText('Gull & Gaff Tackle', L.x + 30, L.y + 56);
  const shopTitleEnd = L.x + 30 + ctx.measureText('Gull & Gaff Tackle').width;
  ctx.font = `italic 15px ${SERIF}`;
  ctx.fillStyle = '#6b5a3e';
  ctx.fillText('dockside, since the old pier burned', shopTitleEnd + 18, L.y + 54);
  ctx.fillStyle = '#b8452f';
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText('ESC ✕', L.close.x + 2, L.close.y + 22);

  L.tabs.forEach((tab, i) => {
    const on = SHELVES[i] === state.shopTab;
    ctx.fillStyle = on ? '#3a5d5c' : '#d8c9a4';
    ctx.beginPath();
    ctx.roundRect(tab.x, tab.y, tab.w, tab.h, 8);
    ctx.fill();
    ctx.fillStyle = on ? '#fff4dc' : '#5a4a32';
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(SHELF_NAMES[SHELVES[i]], tab.x + tab.w / 2, tab.y + 23);
    ctx.textAlign = 'left';
  });

  drawRows(ctx, state, shelfRows(state), L.items, state.shopCursor);

  // The creel counter on the right.
  const cx = L.x + 680;
  ctx.fillStyle = '#2b2116';
  ctx.font = `bold 22px ${SERIF}`;
  ctx.fillText('Your creel', cx, L.y + 112);
  const unsold = state.today.filter((c) => !c.sold);
  ctx.font = `14px ${FONT}`;
  unsold.slice(-8).forEach((c, i) => {
    const s = SPECIES_BY_ID[c.speciesId];
    ctx.fillStyle = '#3d3020';
    fitText(ctx, `${s.name}  ${c.kg.toFixed(2)} kg`, cx, L.y + 146 + i * 30, 218);
    ctx.textAlign = 'right';
    ctx.fillText(String(c.value), cx + 260, L.y + 146 + i * 30);
    ctx.textAlign = 'left';
  });
  if (unsold.length === 0) {
    ctx.fillStyle = '#7a6a4e';
    ctx.fillText('Empty. Go catch something.', cx, L.y + 146);
  }
  ctx.fillStyle = '#3a5d5c';
  ctx.beginPath();
  ctx.roundRect(L.sell.x, L.sell.y, L.sell.w, L.sell.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff4dc';
  ctx.font = `bold 17px ${FONT}`;
  fitText(ctx, `Sell creel (E) for ${unsoldValue(state)}`, L.sell.x + 18, L.sell.y + 30, L.sell.w - 36);
  ctx.fillStyle = '#2b2116';
  ctx.font = `bold 18px ${FONT}`;
  const purseW = ctx.measureText('Purse').width;
  ctx.fillText('Purse', cx, L.y + 520);
  coin(ctx, cx + purseW + 16, L.y + 514, 9);
  ctx.font = `bold 24px ${SERIF}`;
  ctx.fillText(String(state.coins), cx + purseW + 32, L.y + 522);
  ctx.fillStyle = '#6b5a3e';
  ctx.font = `13px ${FONT}`;
  const tip = state.shopTab === 'bait' ? ' · small fish: pellets · medium: crickets, shrimp, live fish · giants: meat or cut fish' : '';
  fitText(ctx, `◀ ▶ shelf · ▲ ▼ pick · ENTER buy or use · click works too${tip}`, L.x + 30, L.y + L.h - 24, L.w - 60);
}

function drawGearIcon(ctx, slot, item, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (slot === 'rod') {
    ctx.strokeStyle = { stormglass: '#4f8fa6', ashline: '#b48a4a', ironwood: '#3a2a1a' }[item.id] ?? '#6b4a28';
    ctx.lineWidth = item.id === 'ironwood' ? 6 : 4;
    ctx.beginPath();
    ctx.moveTo(-26, 22);
    ctx.quadraticCurveTo(0, -4, 28, -26);
    ctx.stroke();
    ctx.fillStyle = '#3a3f46';
    ctx.beginPath();
    ctx.arc(-14, 12, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (slot === 'line') {
    ctx.fillStyle = '#7a5a32';
    ctx.fillRect(-22, -20, 44, 40);
    ctx.fillStyle = item.colour;
    for (let i = 0; i < 6; i += 1) ctx.fillRect(-18, -16 + i * 6, 36, 3);
  } else if (slot === 'pass') {
    ctx.fillStyle = '#e9d9a8';
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-24, -15, 48, 30, 4);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#3a5d5c';
    ctx.beginPath();
    ctx.moveTo(-16, 4);
    ctx.quadraticCurveTo(-4, -10, 6, 2);
    ctx.quadraticCurveTo(12, 8, 18, -4);
    ctx.stroke();
  } else if (item.bait) {
    drawBaitShape(ctx, item);
  } else {
    ctx.fillStyle = item.colour;
    ctx.beginPath();
    ctx.ellipse(0, 0, item.kind === 'spinner' ? 16 : 9, item.kind === 'spinner' ? 6 : 9, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(6, 14, 7, Math.PI, Math.PI * 2.4, true);
    ctx.stroke();
  }
  ctx.restore();
}

/** A bait as a little picture: pellets, a cricket, a shrimp, a meat chunk, a minnow or a cut chunk. */
export function drawBaitShape(ctx, item, small = false) {
  const k = small ? 0.4 : 1;
  ctx.save();
  ctx.scale(k, k);
  ctx.fillStyle = item.colour;
  ctx.strokeStyle = 'rgba(40,30,20,0.6)';
  ctx.lineWidth = 1.5;
  if (item.kind === 'pellet') {
    for (const [dx, dy] of [[-8, 4], [4, 6], [-2, -6], [9, -3], [-12, -5]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (item.kind === 'insect') {
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 6, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(-14, 14);
    ctx.moveTo(4, 2);
    ctx.lineTo(10, 14);
    ctx.moveTo(14, -3);
    ctx.lineTo(24, -14);
    ctx.stroke();
  } else if (item.kind === 'shrimp') {
    ctx.beginPath();
    ctx.arc(0, 0, 13, Math.PI * 0.15, Math.PI * 1.35);
    ctx.lineWidth = 8;
    ctx.strokeStyle = item.colour;
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#7a3a2a';
    ctx.beginPath();
    ctx.moveTo(12, 4);
    ctx.lineTo(24, -6);
    ctx.stroke();
  } else if (item.kind === 'meat' || item.kind === 'cutbait') {
    ctx.beginPath();
    ctx.moveTo(-16, -8);
    ctx.lineTo(12, -12);
    ctx.lineTo(18, 6);
    ctx.lineTo(-12, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = item.kind === 'meat' ? '#f2d7c8' : '#cfd6c8';
    ctx.fillRect(-8, -4, 14, 3);
  } else {
    // A small live fish.
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-24, -7);
    ctx.lineTo(-24, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1b1b1b';
    ctx.beginPath();
    ctx.arc(9, -1, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- journal ----

export function drawJournal(ctx, state) {
  dim(ctx, 0.5);
  const x = 90;
  const y = 50;
  const w = 1100;
  const h = 620;
  paper(ctx, x, y, w, h);
  ctx.fillStyle = '#2b2116';
  ctx.font = `bold 32px ${SERIF}`;
  ctx.fillText("The Angler's Journal", x + 30, y + 52);
  const journalTitleEnd = x + 30 + ctx.measureText("The Angler's Journal").width;
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = '#6b5a3e';
  const subX = Math.max(x + 380, journalTitleEnd + 24);
  fitText(ctx, `${speciesFound(state)} of ${SPECIES.length} species found · ${state.lifetime.catches} fish landed · ${state.lifetime.coins} coins earned`, subX, y + 50, x + w - 30 - subX);
  SPECIES.forEach((s, i) => {
    // Six cards a row, three rows: room for all eighteen species.
    const col = i % 6;
    const row = Math.floor(i / 6);
    const cw = 166;
    const ch = 168;
    const cx = x + 30 + col * (cw + 8);
    const cy = y + 76 + row * (ch + 10);
    const entry = state.journal[s.id];
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 8);
    ctx.fill();
    if (entry) {
      drawFish(ctx, s, entry.bestKg, cx + cw / 2, cy + 52, 1, 0.6, { zoom: Math.min(1.4, 108 / fishLength(s, entry.bestKg)) });
    } else {
      ctx.globalAlpha = 0.9;
      drawFish(ctx, { ...s, look: { ...s.look, back: '#4a4436', belly: '#4a4436', fin: '#4a4436', patternColor: '#4a4436', pattern: 'none' } }, s.weight[0], cx + cw / 2, cy + 52, 1, 0.6, { zoom: Math.min(1.4, 104 / fishLength(s, s.weight[0])) });
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#2b2116';
    ctx.font = `bold 15px ${SERIF}`;
    fitText(ctx, entry ? s.name : '???', cx + 10, cy + 112, cw - 20);
    ctx.fillStyle = '#6b5a3e';
    ctx.font = `12px ${FONT}`;
    const where = s.spots.map((id) => SPOT_BY_ID[id].name.split(' ')[0]).join(', ');
    // Short clock: whole hours lose their ':00' so two feeding windows fit one card line.
    const short = (m) => clockLabel(m).replace(':00', '');
    const when = s.hours.map(([a, b]) => `${short(a)}–${short(b)}`).join(', ');
    const lines = entry ? [`${entry.count} caught · best ${entry.bestKg.toFixed(2)} kg`, where, `Feeds ${when}`] : [`Seen around ${where}`, `Feeds ${when}`];
    lines.forEach((line, k) => fitText(ctx, line, cx + 10, cy + 130 + k * 15, cw - 20));
  });
}

// ---- the day's ledger ----

export function ledgerLayout() {
  return { x: 240, y: 50, w: 800, h: 620, next: { x: 764, y: 608, w: 248, h: 46 } };
}

export function drawLedger(ctx, state) {
  const L = ledgerLayout();
  const sum = daySummary(state);
  dim(ctx, 0.5);
  paper(ctx, L.x, L.y, L.w, L.h);
  ctx.fillStyle = '#2b2116';
  ctx.font = `bold 34px ${SERIF}`;
  ctx.fillText(`Tide Ledger · Day ${sum.day}`, L.x + 36, L.y + 60);
  ctx.font = `italic 15px ${SERIF}`;
  ctx.fillStyle = '#6b5a3e';
  fitText(ctx, sum.spots.length ? `Fished ${sum.spots.join(', ')}` : 'An empty day on the water', L.x + 36, L.y + 86, L.w - 72);

  const tx = L.x + 36;
  let ty = L.y + 128;
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillStyle = '#8a6d3b';
  ctx.fillText('SPECIES', tx, ty);
  ctx.fillText('CAUGHT', tx + 330, ty);
  ctx.fillText('WEIGHT', tx + 440, ty);
  ctx.textAlign = 'right';
  ctx.fillText('WORTH', tx + 720, ty);
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#b79c66';
  ctx.beginPath();
  ctx.moveTo(tx, ty + 10);
  ctx.lineTo(tx + 724, ty + 10);
  ctx.stroke();
  ty += 40;
  for (const row of sum.rows.slice(0, 8)) {
    drawFish(ctx, row.species, row.species.weight[0], tx + 24, ty - 6, 1, 0.5, { zoom: Math.min(0.9, 44 / fishLength(row.species, row.species.weight[0])) });
    ctx.fillStyle = '#2b2116';
    ctx.font = `17px ${SERIF}`;
    fitText(ctx, row.species.name, tx + 62, ty, 256);
    ctx.font = `16px ${FONT}`;
    ctx.fillText(`× ${row.count}`, tx + 330, ty);
    ctx.fillText(`${row.kg.toFixed(2)} kg`, tx + 440, ty);
    ctx.textAlign = 'right';
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillText(String(row.value), tx + 720, ty);
    ctx.textAlign = 'left';
    ty += 38;
  }
  ctx.strokeStyle = '#b79c66';
  ctx.beginPath();
  ctx.moveTo(tx, L.y + 482);
  ctx.lineTo(tx + 724, L.y + 482);
  ctx.stroke();
  ctx.fillStyle = '#2b2116';
  ctx.font = `bold 18px ${FONT}`;
  ctx.fillText(`${sum.count} fish · ${sum.kg.toFixed(2)} kg`, tx, L.y + 516);
  if (sum.best) {
    ctx.font = `14px ${FONT}`;
    ctx.fillStyle = '#6b5a3e';
    fitText(ctx, `Best: ${SPECIES_BY_ID[sum.best.speciesId].name}, ${sum.best.kg.toFixed(2)} kg at ${clockLabel(sum.best.minute)}`, tx, L.y + 540, 440);
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8a6d3b';
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText("THE DAY WAS WORTH", tx + 720, L.y + 504);
  ctx.fillStyle = '#2b2116';
  ctx.font = `bold 40px ${SERIF}`;
  ctx.fillText(String(sum.value), tx + 720, L.y + 546);
  const vw = ctx.measureText(String(sum.value)).width;
  ctx.textAlign = 'left';
  coin(ctx, tx + 704 - vw, L.y + 532, 12);

  ctx.fillStyle = '#3a5d5c';
  ctx.beginPath();
  ctx.roundRect(L.next.x, L.next.y, L.next.w, L.next.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff4dc';
  ctx.font = `bold 17px ${FONT}`;
  fitText(ctx, 'Sell & sleep (ENTER) ▶', L.next.x + 22, L.next.y + 29, L.next.w - 40);
  ctx.fillStyle = '#6b5a3e';
  ctx.font = `13px ${FONT}`;
  fitText(ctx, `Purse ${state.coins} + ${unsoldValue(state)} from the market`, tx, L.y + 588, 460);
  const tomorrow = rollWeather(state.seed, state.day + 1);
  fitText(ctx, `Tomorrow: ${weatherTip(tomorrow, state.day + 1)}`, tx, L.y + 606, 460);
}

export function drawTravelFade(ctx, state) {
  if (!state.travel) return;
  const t = state.travel.t;
  const a = t < 0.5 ? t * 2 : (1 - t) * 2;
  ctx.fillStyle = `rgba(4, 8, 16, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (a > 0.6) {
    ctx.fillStyle = '#ffe9b8';
    ctx.font = `italic 28px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText(`Rowing to ${SPOT_BY_ID[state.travel.to].name}…`, VIEW.width / 2, VIEW.height / 2);
    ctx.textAlign = 'left';
  }
}

export { panel };

// ---- the tackle bag ----

export function bagLayout(state) {
  const x = 150;
  const y = 70;
  const rows = bagRows(state);
  const step = Math.min(78, Math.floor(392 / Math.max(1, rows.length)));
  const tabs = BAG_TABS.map((_, i) => ({ x: x + 30 + i * 124, y: y + 82, w: 118, h: 34 }));
  const items = rows.map((_, i) => ({ x: x + 30, y: y + 128 + i * step, w: 610, h: step - 6 }));
  return { x, y, w: 980, h: 560, tabs, items, close: { x: x + 900, y: y + 24, w: 52, h: 34 } };
}

export function drawBag(ctx, state) {
  const L = bagLayout(state);
  dim(ctx, 0.5);
  paper(ctx, L.x, L.y, L.w, L.h);
  ctx.fillStyle = '#2b2116';
  ctx.font = `bold 34px ${SERIF}`;
  ctx.fillText('Tackle Bag', L.x + 30, L.y + 56);
  const titleEnd = L.x + 30 + ctx.measureText('Tackle Bag').width;
  ctx.font = `italic 15px ${SERIF}`;
  ctx.fillStyle = '#6b5a3e';
  fitText(ctx, 'what you carry, and what is on the line', titleEnd + 18, L.y + 54, L.close.x - titleEnd - 40);
  ctx.fillStyle = '#b8452f';
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText('ESC ✕', L.close.x + 2, L.close.y + 22);

  L.tabs.forEach((tab, i) => {
    const on = BAG_TABS[i] === state.bagTab;
    ctx.fillStyle = on ? '#3a5d5c' : '#d8c9a4';
    ctx.beginPath();
    ctx.roundRect(tab.x, tab.y, tab.w, tab.h, 8);
    ctx.fill();
    ctx.fillStyle = on ? '#fff4dc' : '#5a4a32';
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'center';
    fitText(ctx, BAG_NAMES[BAG_TABS[i]], tab.x + tab.w / 2, tab.y + 23, tab.w - 12);
    ctx.textAlign = 'left';
  });

  const rows = bagRows(state);
  drawRows(ctx, state, rows, L.items, state.bagCursor);
  if (rows.length === 0) {
    ctx.fillStyle = '#7a6a4e';
    ctx.font = `15px ${FONT}`;
    ctx.fillText('Nothing here yet. The shop (B) sells more.', L.x + 40, L.y + 160);
  }

  // What is rigged right now, on the right.
  const cx = L.x + 680;
  const cw = 270;
  ctx.fillStyle = '#2b2116';
  ctx.font = `bold 22px ${SERIF}`;
  ctx.fillText('Rigged now', cx, L.y + 112);
  const rod = gearItem('rod', state.equipped.rod);
  const line = gearItem('line', state.equipped.line);
  const lure = gearItem('lure', state.equipped.lure);
  const rigged = [
    ['Rod', rod.name, conditionOf(state, 'rod', rod.id)],
    ['Line', line.name, conditionOf(state, 'line', line.id)],
    ['Hook', lure.name, null],
  ];
  rigged.forEach(([label, name, c], i) => {
    const ry = L.y + 150 + i * 58;
    ctx.fillStyle = '#7a6a4e';
    ctx.font = `12px ${FONT}`;
    ctx.fillText(label.toUpperCase(), cx, ry);
    ctx.fillStyle = '#2b2116';
    ctx.font = `bold 16px ${SERIF}`;
    fitText(ctx, name, cx, ry + 20, cw);
    const sub = c == null ? (lure.bait ? `${baitCount(state, lure.id)} left` : 'never runs out') : c <= 0 ? 'BROKEN' : `${Math.round(c * 100)}%`;
    if (c != null) {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(cx, ry + 28, 180, 6);
      ctx.fillStyle = c <= 0 ? '#b8452f' : c < 0.4 ? '#c98a2b' : '#3a7d4f';
      ctx.fillRect(cx, ry + 28, 180 * Math.max(0, c), 6);
    }
    ctx.fillStyle = c != null && c <= 0 ? '#b8452f' : '#5a4a32';
    ctx.font = `13px ${FONT}`;
    ctx.textAlign = 'right';
    fitText(ctx, sub, cx + cw, ry, 80);
    ctx.textAlign = 'left';
  });

  // Every bait on hand, at a glance.
  ctx.fillStyle = '#2b2116';
  ctx.font = `bold 18px ${SERIF}`;
  ctx.fillText('Bait on hand', cx, L.y + 340);
  const baits = LURES.filter((l) => l.bait);
  ctx.font = `13px ${FONT}`;
  baits.forEach((b, i) => {
    const by = L.y + 364 + i * 20;
    const n = baitCount(state, b.id);
    ctx.fillStyle = n ? '#3d3020' : '#9a8a6e';
    fitText(ctx, b.name, cx, by, cw - 50);
    ctx.textAlign = 'right';
    ctx.fillText(String(n), cx + cw, by);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#7a6a4e';
  ctx.font = `12px ${FONT}`;
  fitText(ctx, '←/→ tabs · ↑/↓ pick · ENTER use · I or ESC close', L.x + 30, L.y + L.h - 22, 620);
}
