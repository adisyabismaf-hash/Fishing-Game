// The angler's skiff: the boat rocking on the swell, the angler in a knit cap, the rod bending under
// the line's tension, the line itself (sagging when slack, drawn taut and reddening near snapping),
// the float on the surface and the lure or hooked fish on the end.

import { BOAT, WATERLINE } from '../config.js';
import { gearItem } from '../gear.js';
import { skyAt } from '../clock.js';
import { rodTip } from '../cast.js';
import { surfaceY } from './water.js';
import { drawBaitShape } from './panels.js';

export function drawBoat(ctx, state) {
  const sky = skyAt(state.minute);
  const t = state.time;
  const rock = Math.sin(t * 1.3) * 0.025;
  const bob = surfaceY(BOAT.x, t) - WATERLINE;
  ctx.save();
  ctx.translate(BOAT.x, BOAT.y + bob);
  ctx.rotate(rock);

  // Lantern glow after dusk.
  if (sky.light < 0.7) {
    const g = ctx.createRadialGradient(-60, -60, 4, -60, -60, 140);
    g.addColorStop(0, `rgba(255,190,90,${(0.55 * (1 - sky.light)).toFixed(2)})`);
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-200, -200, 300, 280);
  }

  // Hull.
  ctx.fillStyle = '#6b3f22';
  ctx.beginPath();
  ctx.moveTo(-120, -30);
  ctx.lineTo(110, -30);
  ctx.quadraticCurveTo(100, 10, 60, 16);
  ctx.lineTo(-90, 16);
  ctx.quadraticCurveTo(-120, 0, -120, -30);
  ctx.fill();
  ctx.fillStyle = '#8a5530';
  ctx.fillRect(-118, -34, 230, 8);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1.5;
  for (const y of [-16, -4, 6]) {
    ctx.beginPath();
    ctx.moveTo(-112, y);
    ctx.lineTo(100, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#d9c9a0';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillText('SALT WREN', -70, -12);

  // Lantern on its pole.
  ctx.strokeStyle = '#2a1c12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-100, -34);
  ctx.lineTo(-100, -86);
  ctx.lineTo(-70, -86);
  ctx.stroke();
  ctx.fillStyle = sky.light < 0.7 ? '#ffd27a' : '#c9b27a';
  ctx.fillRect(-66, -84, 12, 16);
  ctx.strokeStyle = '#2a1c12';
  ctx.strokeRect(-66, -84, 12, 16);

  // The creel basket, fuller as the day's catch grows.
  ctx.fillStyle = '#a07a3c';
  ctx.fillRect(48, -52, 34, 22);
  ctx.strokeStyle = '#6b4d22';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(50 + i * 7, -52);
    ctx.lineTo(50 + i * 7, -30);
    ctx.stroke();
  }
  const tails = Math.min(5, state.today.length);
  ctx.fillStyle = '#c9d6d9';
  for (let i = 0; i < tails; i += 1) {
    ctx.beginPath();
    ctx.moveTo(54 + i * 6, -52);
    ctx.lineTo(50 + i * 6, -60);
    ctx.lineTo(58 + i * 6, -60);
    ctx.fill();
  }

  drawAngler(ctx, state);
  ctx.restore();
}

function drawAngler(ctx, state) {
  const tension = state.hooked ? state.hooked.tension : 0;
  const lean = state.hooked ? state.hooked.lean : 0;
  const charging = state.phase === 'charging' ? state.cast.power : 0;
  ctx.save();
  ctx.translate(-10, -34);
  ctx.rotate(-lean * 0.12 - charging * 0.15 + tension * 0.05);
  // Body in an oilskin coat.
  ctx.fillStyle = '#d6a12b';
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(-16, -52);
  ctx.quadraticCurveTo(0, -62, 16, -52);
  ctx.lineTo(20, 0);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(-2, -50, 3, 50);
  // Head, beard and knit cap.
  ctx.fillStyle = '#e8b58f';
  ctx.beginPath();
  ctx.arc(0, -68, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8b5a3a';
  ctx.beginPath();
  ctx.arc(2, -62, 9, 0.1, Math.PI - 0.1);
  ctx.fill();
  ctx.fillStyle = '#b83b3b';
  ctx.beginPath();
  ctx.arc(0, -72, 12.5, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -73, 26, 5);
  ctx.fillStyle = '#f0e6d2';
  ctx.beginPath();
  ctx.arc(0, -86, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(5, -71, 2.5, 2.5);
  // Arms reaching to the rod grip.
  ctx.strokeStyle = '#c48f22';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, -44);
  ctx.lineTo(34, -36 - tension * 6);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.restore();
}

/** The rod from the angler's hands to its tip, curved down toward the pull. */
export function drawRodAndLine(ctx, state) {
  const t = state.time;
  const bob = surfaceY(BOAT.x, t) - WATERLINE;
  const lift = state.phase === 'charging' ? state.cast.power : 0;
  const tip = rodTip(state, lift);
  tip.y += bob;
  const grip = { x: BOAT.x + 26, y: BOAT.y - 66 + bob };
  const tension = state.hooked ? state.hooked.tension : 0;
  const rod = gearItem('rod', state.equipped.rod);

  ctx.strokeStyle = rod.id === 'stormglass' ? '#7fb6c9' : rod.id === 'ashline' ? '#c9a46a' : '#7a5a32';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo(grip.x + 30 - tension * 10, grip.y - 74 - tension * 6, tip.x, tip.y);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2a2018';
  ctx.beginPath();
  ctx.moveTo(grip.x, grip.y);
  ctx.lineTo(grip.x + 10, grip.y - 14);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#3a3f46';
  ctx.beginPath();
  ctx.arc(grip.x + 8, grip.y - 6, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9aa3ad';
  ctx.lineWidth = 1.5;
  const spin = state.hooked && state.hooked.reeling ? t * 20 : 0;
  ctx.beginPath();
  ctx.moveTo(grip.x + 8, grip.y - 6);
  ctx.lineTo(grip.x + 8 + Math.cos(spin) * 7, grip.y - 6 + Math.sin(spin) * 7);
  ctx.stroke();
  ctx.lineCap = 'butt';

  drawLine(ctx, state, tip, tension);
}

function drawLine(ctx, state, tip, tension) {
  const lure = state.lure;
  if (!lure) return;
  const line = gearItem('line', state.equipped.line);
  const over = state.hooked ? Math.max(0, Math.min(1, (tension - 0.7) / 0.35)) : 0;
  ctx.strokeStyle = over > 0 ? `rgb(${255},${Math.round(230 - over * 170)},${Math.round(200 - over * 160)})` : line.colour;
  ctx.lineWidth = 1.4 + over * 0.8;
  ctx.globalAlpha = 0.95;

  if (state.phase === 'flying') {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + lure.x) / 2, Math.max(tip.y, lure.y) + 20, lure.x, lure.y);
    ctx.stroke();
    drawLure(ctx, state, lure.x, lure.y);
    ctx.globalAlpha = 1;
    return;
  }

  if (state.hooked) {
    // A taut line runs straight into the water toward the fish; a slack one sags.
    const fish = state.hooked.fish;
    const entryX = tip.x + (fish.x - tip.x) * 0.55;
    const sag = (1 - Math.min(1, tension)) * 40;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + entryX) / 2, (tip.y + WATERLINE) / 2 + sag, entryX, WATERLINE);
    ctx.lineTo(lure.x, lure.y);
    ctx.stroke();
    // The line cuts a little wake where it enters the water.
    ctx.strokeStyle = `rgba(255,255,255,${(0.35 + tension * 0.4).toFixed(2)})`;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 2; i += 1) {
      const r = 6 + i * 7 + Math.sin(state.time * 9 + i) * 2;
      ctx.beginPath();
      ctx.ellipse(entryX, WATERLINE + 1, r, 2 + i, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (tension > 0.85) {
      ctx.strokeStyle = `rgba(255,255,255,${((tension - 0.85) * 2).toFixed(2)})`;
      ctx.lineWidth = 0.8;
      const jitter = Math.sin(state.time * 70) * 1.2;
      ctx.beginPath();
      ctx.moveTo(tip.x, tip.y + jitter);
      ctx.lineTo(entryX, WATERLINE - jitter);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return;
  }

  // Resting: rod tip to the float, then the float down to the lure.
  const floatX = lure.x;
  const floatY = lure.bobberY;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + floatX) / 2, (tip.y + floatY) / 2 + 36, floatX, floatY);
  ctx.stroke();
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.moveTo(floatX, floatY + 6);
  ctx.lineTo(lure.x, lure.y);
  ctx.stroke();
  ctx.globalAlpha = 1;
  drawFloat(ctx, floatX, floatY, lure.twitch);
  drawLure(ctx, state, lure.x, lure.y);
}

function drawFloat(ctx, x, y, twitch) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(twitch * 12) * 0.3 * Math.min(1, twitch));
  ctx.fillStyle = '#f2efe6';
  ctx.beginPath();
  ctx.ellipse(0, 3, 5, 6, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#e0412f';
  ctx.beginPath();
  ctx.ellipse(0, 3, 5, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(-0.8, -10, 1.6, 7);
  ctx.restore();
}

function drawLure(ctx, state, x, y) {
  const item = gearItem('lure', state.equipped.lure);
  ctx.save();
  ctx.translate(x, y);
  if (item.kind === 'spinner') {
    ctx.rotate(state.time * 8);
    ctx.fillStyle = item.colour;
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'glow') {
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 18);
    g.addColorStop(0, 'rgba(255,230,140,0.9)');
    g.addColorStop(1, 'rgba(255,230,140,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-18, -18, 36, 36);
    ctx.fillStyle = item.colour;
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.bait) {
    // Live bait wriggles on the hook; the rest just hangs.
    if (item.kind === 'smallfish' || item.kind === 'livefish') ctx.rotate(Math.sin(state.time * 9) * 0.35);
    drawBaitShape(ctx, item, true);
  } else {
    ctx.fillStyle = item.colour;
    ctx.beginPath();
    ctx.arc(0, 0, item.kind === 'jig' ? 4 : 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#c8ccd2';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(2, 5, 3.5, Math.PI, Math.PI * 2.4, true);
  ctx.stroke();
  ctx.restore();
}
