// The water: the cross-section below the surface (its colour per spot and hour, light shafts, drifting
// motes, the floor and its scenery of reeds, kelp, trench rock or drowned trees, a depth gauge), then the surface
// band itself with its swell, the sky's reflection, ripples and splashes.

import { VIEW, WATERLINE } from '../config.js';
import { skyAt, mixColour } from '../clock.js';
import { SPOT_BY_ID } from '../spots.js';

export function drawUnderwater(ctx, state) {
  const spot = SPOT_BY_ID[state.spotId];
  const sky = skyAt(state.minute);
  const night = 1 - sky.light;
  const top = mixColour(spot.water.top, '#06101c', night * 0.75);
  const bottom = mixColour(spot.water.bottom, '#010309', night * 0.6);
  const grad = ctx.createLinearGradient(0, WATERLINE, 0, VIEW.height);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATERLINE, VIEW.width, VIEW.height - WATERLINE);

  drawLightShafts(ctx, state, sky.light);
  drawFloor(ctx, state, spot, night);
  drawMotes(ctx, state, night);
}

function drawLightShafts(ctx, state, light) {
  if (light < 0.35) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i += 1) {
    const x = 300 + i * 170 + Math.sin(state.time * 0.3 + i) * 30;
    const g = ctx.createLinearGradient(0, WATERLINE, 0, WATERLINE + 300);
    g.addColorStop(0, `rgba(255,255,220,${(0.07 * light).toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,255,220,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, WATERLINE);
    ctx.lineTo(x + 50, WATERLINE);
    ctx.lineTo(x + 140, WATERLINE + 300);
    ctx.lineTo(x + 40, WATERLINE + 300);
    ctx.fill();
  }
  ctx.restore();
}

function drawMotes(ctx, state, night) {
  let s = 5;
  for (let i = 0; i < 46; i += 1) {
    s = (s * 9301 + 49297) % 233280;
    const x = ((s / 233280) * VIEW.width + state.time * 4) % VIEW.width;
    s = (s * 9301 + 49297) % 233280;
    const y = WATERLINE + 20 + ((s / 233280) * 380 + Math.sin(state.time + i) * 6);
    if (night > 0.5 && state.spotId === 'trench' && i % 3 === 0) {
      ctx.fillStyle = `rgba(120,240,255,${(0.5 * night).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }
}

function drawFloor(ctx, state, spot, night) {
  const sand = mixColour(spot.id === 'trench' ? '#3c3a3a' : spot.id === 'oxbow' ? '#3e3220' : '#8a7a55', '#0a0a10', night * 0.6);
  const y0 = spot.floorY;
  // Sea floor line.
  ctx.fillStyle = sand;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  ctx.lineTo(0, y0 - 40);
  for (let x = 0; x <= VIEW.width; x += 32) {
    const shelf = spot.id === 'trench' && x < 330 ? -150 : 0;
    ctx.lineTo(x, y0 + shelf + Math.sin(x * 0.02) * 6 + Math.sin(x * 0.007) * 10);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.fill();

  if (spot.scenery === 'reeds') drawReedBed(ctx, state, y0, night);
  else if (spot.scenery === 'kelp') drawKelpForest(ctx, state, y0, night);
  else if (spot.scenery === 'oxbow') drawDrownedTrees(ctx, state, y0, night);
  else drawTrenchRocks(ctx, state, y0, night);
}

function drawReedBed(ctx, state, y0, night) {
  const stem = mixColour('#4f6a2a', '#0b120a', night * 0.6);
  ctx.strokeStyle = stem;
  ctx.lineWidth = 3;
  for (let i = 0; i < 26; i += 1) {
    const x = 20 + i * 12 + (i % 3) * 4;
    const sway = Math.sin(state.time * 0.9 + i) * 5;
    const tall = 250 + (i % 5) * 22;
    ctx.beginPath();
    ctx.moveTo(x, y0 + 10);
    ctx.quadraticCurveTo(x + sway, y0 - tall * 0.5, x + sway * 1.6, y0 - tall);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.fillStyle = mixColour('#5a3a1e', '#100a05', night * 0.6);
      ctx.beginPath();
      ctx.ellipse(x + sway * 1.6, y0 - tall - 8, 3.5, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = mixColour('#6f6a48', '#0a0a08', night * 0.6);
  for (let i = 0; i < 14; i += 1) {
    ctx.beginPath();
    ctx.ellipse(380 + i * 64, y0 + 8 + (i % 3) * 4, 14 + (i % 4) * 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKelpForest(ctx, state, y0, night) {
  for (let i = 0; i < 16; i += 1) {
    const x = 330 + i * 62 + (i % 3) * 14;
    const tall = 120 + ((i * 47) % 170);
    const colour = mixColour(i % 2 ? '#3d6b2e' : '#5c7d2a', '#050c08', night * 0.65);
    // The stalk first, as one swaying path; its blades after, so they never break the path.
    const joints = [[x, y0 + 6]];
    for (let k = 1; k <= 10; k += 1) {
      joints.push([x + Math.sin(state.time * 0.8 + i + k * 0.5) * (4 + k * 1.4), y0 + 6 - (tall * k) / 10]);
    }
    ctx.strokeStyle = colour;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(joints[0][0], joints[0][1]);
    for (let k = 1; k < joints.length; k += 1) {
      const [px, py] = joints[k - 1];
      const [nx, ny] = joints[k];
      ctx.quadraticCurveTo(px, (py + ny) / 2, nx, ny);
    }
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = colour;
    joints.forEach(([nx, ny], k) => {
      if (k === 0 || k % 2) return;
      const side = k % 4 === 0 ? 1 : -1;
      ctx.beginPath();
      ctx.ellipse(nx + side * 9, ny + 2, 11, 4, side * 0.55, 0, Math.PI * 2);
      ctx.fill();
    });
    // A float bladder at the top of each stalk.
    const [tx, ty] = joints[joints.length - 1];
    ctx.fillStyle = mixColour('#8a8a3a', '#050c08', night * 0.65);
    ctx.beginPath();
    ctx.arc(tx, ty, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = mixColour('#8c6f5c', '#0a0808', night * 0.6);
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.ellipse(360 + i * 110, y0 + 10, 26, 12, 0, Math.PI, 0);
    ctx.fill();
  }
}

/** The oxbow floor: drowned tree trunks leaning out of the silt, their roots, and sunken leaves. */
function drawDrownedTrees(ctx, state, y0, night) {
  const wood = mixColour('#3a2c1a', '#050403', night * 0.6);
  ctx.fillStyle = wood;
  ctx.strokeStyle = wood;
  for (const [x, lean, tall, w] of [[60, 0.18, 340, 34], [250, -0.12, 300, 26], [760, 0.3, 200, 22], [1040, -0.22, 260, 30]]) {
    ctx.save();
    ctx.translate(x, y0 + 8);
    ctx.rotate(lean);
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    ctx.lineTo(-w * 0.32, -tall);
    ctx.lineTo(w * 0.32, -tall);
    ctx.lineTo(w / 2, 0);
    ctx.fill();
    // Broken branch stubs.
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -tall * 0.55);
    ctx.lineTo(w * 1.4, -tall * 0.68);
    ctx.moveTo(0, -tall * 0.78);
    ctx.lineTo(-w * 1.2, -tall * 0.9);
    ctx.stroke();
    ctx.restore();
    // Roots spreading over the silt.
    ctx.lineWidth = 4;
    for (let r = -2; r <= 2; r += 1) {
      ctx.beginPath();
      ctx.moveTo(x, y0 + 4);
      ctx.quadraticCurveTo(x + r * 22, y0 - 10, x + r * 42, y0 + 10);
      ctx.stroke();
    }
  }
  // Slow drifting leaves and silt.
  ctx.fillStyle = mixColour('#7a5a2a', '#0a0805', night * 0.6);
  for (let i = 0; i < 18; i += 1) {
    const x = (i * 83 + state.time * (3 + (i % 3))) % VIEW.width;
    const y = WATERLINE + 40 + ((i * 131) % 300) + Math.sin(state.time * 0.7 + i) * 5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(state.time * 0.4 + i);
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawTrenchRocks(ctx, state, y0, night) {
  ctx.fillStyle = mixColour('#2e3440', '#05070b', night * 0.6);
  ctx.beginPath();
  ctx.moveTo(0, y0 - 150);
  ctx.lineTo(300, y0 - 160);
  ctx.lineTo(340, y0 - 60);
  ctx.lineTo(320, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.fill();
  for (let i = 0; i < 7; i += 1) {
    const x = 420 + i * 120;
    ctx.beginPath();
    ctx.moveTo(x - 30, y0 + 10);
    ctx.lineTo(x - 10, y0 - 22 - (i % 3) * 10);
    ctx.lineTo(x + 20, y0 - 12);
    ctx.lineTo(x + 34, y0 + 10);
    ctx.fill();
  }
  // Sea pens that glow faintly in the dark.
  for (let i = 0; i < 8; i += 1) {
    const x = 380 + i * 110 + 30;
    const glow = 0.25 + night * 0.6 + Math.sin(state.time * 1.5 + i) * 0.1;
    ctx.strokeStyle = `rgba(150,230,255,${glow.toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y0 + 4);
    ctx.lineTo(x + Math.sin(state.time + i) * 3, y0 - 26);
    ctx.stroke();
  }
}

/** The surface band: the swell line, the sky reflected in it, and the rings and splashes on it. */
export function drawSurface(ctx, state) {
  const sky = skyAt(state.minute);
  const spot = SPOT_BY_ID[state.spotId];
  const t = state.time;
  const shine = ctx.createLinearGradient(0, WATERLINE - 4, 0, WATERLINE + 26);
  shine.addColorStop(0, mixColour(sky.bottom, spot.water.top, 0.35) + 'ee');
  shine.addColorStop(1, mixColour(sky.bottom, spot.water.top, 0.8) + '00');
  ctx.fillStyle = shine;
  ctx.beginPath();
  ctx.moveTo(0, WATERLINE + 30);
  for (let x = 0; x <= VIEW.width; x += 16) ctx.lineTo(x, surfaceY(x, t));
  ctx.lineTo(VIEW.width, WATERLINE + 30);
  ctx.fill();

  ctx.strokeStyle = `rgba(255,255,255,${(0.35 + sky.light * 0.3).toFixed(2)})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.width; x += 8) {
    const y = surfaceY(x, t);
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Glints of the sun or moon on the swell.
  ctx.fillStyle = mixColour('#ffffff', sky.glow, 0.5);
  for (let i = 0; i < 24; i += 1) {
    const x = (i * 57 + t * 10) % VIEW.width;
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 3 + i);
    ctx.fillRect(x, surfaceY(x, t) + 4 + (i % 4) * 5, 10 + (i % 3) * 6, 1.5);
  }
  ctx.globalAlpha = 1;

  for (const r of state.ripples) {
    const k = r.age / r.life;
    ctx.strokeStyle = `rgba(255,255,255,${(0.6 * (1 - k) * r.strength).toFixed(3)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(r.x, WATERLINE + 2, 8 + k * 50 * r.strength, 2 + k * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(235,248,255,0.9)';
  for (const p of state.particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (1 - p.age / p.life * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }
}

export function surfaceY(x, t) {
  return WATERLINE + Math.sin(x * 0.018 + t * 1.6) * 2.2 + Math.sin(x * 0.043 - t * 2.1) * 1.2;
}

/** The metres gauge down the right edge, with the lure's depth marked. */
export function drawDepthGauge(ctx, state, lureY) {
  const spot = SPOT_BY_ID[state.spotId];
  const x = VIEW.width - 22;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.font = '11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.beginPath();
  ctx.moveTo(x, WATERLINE + 8);
  ctx.lineTo(x, spot.floorY);
  ctx.stroke();
  const steps = 4;
  for (let i = 0; i <= steps; i += 1) {
    const y = WATERLINE + 8 + ((spot.floorY - WATERLINE - 8) * i) / steps;
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x, y);
    ctx.stroke();
    const metres = (spot.depthMetres * i) / steps;
    ctx.fillText(`${Number.isInteger(metres) ? metres : metres.toFixed(1)}m`, x - 9, y + 4);
  }
  if (lureY != null) {
    ctx.fillStyle = '#ffd36b';
    ctx.beginPath();
    ctx.moveTo(x + 2, lureY);
    ctx.lineTo(x + 10, lureY - 5);
    ctx.lineTo(x + 10, lureY + 5);
    ctx.fill();
  }
  ctx.textAlign = 'left';
}
