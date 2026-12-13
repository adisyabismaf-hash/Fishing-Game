// Draws a fish of any species from its `look` in species.js: a body outline per shape (perch, bream,
// pike, wrasse, mackerel, grouper, cod, ribbon, eel, ray, gar, arapaima, piranha), shaded back to belly, with its fins, its
// markings, an eye and a tail that beats with the swim phase. Drawn facing right, then mirrored.

const ASPECT = { perch: 0.38, bream: 0.56, pike: 0.2, wrasse: 0.36, mackerel: 0.24, grouper: 0.42, cod: 0.3, ribbon: 0.11, eel: 0.1, ray: 0.7, gar: 0.13, arapaima: 0.2, piranha: 0.62, shark: 0.22 };

/** On-screen length in pixels for a fish of `kg`, from its species' size and weight range. */
export function fishLength(species, kg, zoom = 1) {
  const [lo, hi] = species.weight;
  const t = Math.max(0, Math.min(1.3, (kg - lo) / (hi - lo)));
  return species.look.size * (0.72 + 0.55 * t) * zoom;
}

export function drawFish(ctx, species, kg, x, y, facing, phase, opts = {}) {
  const look = species.look;
  const L = fishLength(species, kg, opts.zoom ?? 1);
  const H = L * (ASPECT[look.shape] ?? 0.34);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing < 0 ? -1 : 1, 1);
  if (opts.tilt) ctx.rotate(opts.tilt);
  ctx.globalAlpha = opts.alpha ?? 1;
  if (opts.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 6;
  }
  if (look.shape === 'eel') drawEel(ctx, look, L, H, phase);
  else if (look.shape === 'ray') drawRay(ctx, look, L, phase);
  else drawBodied(ctx, look, L, H, phase);
  ctx.restore();
}

function bodyPath(ctx, shape, L, H) {
  const nose = L * 0.5;
  const tailBase = -L * 0.36;
  const snout = shape === 'shark' ? -0.08 : shape === 'pike' || shape === 'gar' ? 0.06 : shape === 'grouper' || shape === 'piranha' ? 0.18 : 0.1;
  ctx.beginPath();
  ctx.moveTo(nose, H * snout);
  ctx.bezierCurveTo(nose - L * 0.06, -H * 0.42, L * 0.12, -H * 0.62, -L * 0.08, -H * 0.5);
  ctx.bezierCurveTo(-L * 0.24, -H * 0.4, tailBase + L * 0.04, -H * 0.16, tailBase, -H * 0.11);
  ctx.lineTo(tailBase, H * 0.11);
  ctx.bezierCurveTo(tailBase + L * 0.06, H * 0.2, -L * 0.2, H * 0.46, -L * 0.02, H * 0.5);
  ctx.bezierCurveTo(L * 0.18, H * 0.55, nose - L * 0.04, H * 0.4, nose, H * snout);
  ctx.closePath();
}

function drawBodied(ctx, look, L, H, phase) {
  const beat = Math.sin(phase) * 0.28;
  const tailBase = -L * 0.36;

  // Tail fin, swinging with the swim beat.
  ctx.save();
  ctx.translate(tailBase + 2, 0);
  ctx.rotate(beat);
  ctx.fillStyle = look.fin;
  ctx.beginPath();
  const span = look.shape === 'ribbon' ? H * 1.4 : H * 0.62;
  const len = look.shape === 'ribbon' ? L * 0.08 : L * 0.2;
  if (look.shape === 'shark') {
    // Long upper lobe, short lower one.
    ctx.moveTo(4, -H * 0.12);
    ctx.quadraticCurveTo(-L * 0.12, -H * 0.5, -L * 0.24, -H * 1.05);
    ctx.quadraticCurveTo(-L * 0.16, -H * 0.2, -L * 0.1, H * 0.12);
    ctx.lineTo(-L * 0.13, H * 0.55);
    ctx.quadraticCurveTo(-L * 0.04, H * 0.2, 4, H * 0.1);
  } else {
    ctx.moveTo(2, 0);
    ctx.quadraticCurveTo(-len * 0.6, -span * 0.3, -len, -span);
    ctx.quadraticCurveTo(-len * 0.62, 0, -len, span);
    ctx.quadraticCurveTo(-len * 0.6, span * 0.3, 2, 0);
  }
  ctx.fill();
  ctx.restore();

  // Dorsal and anal fins; the river giants carry theirs far back, by the tail.
  const backFins = look.shape === 'gar' || look.shape === 'arapaima';
  ctx.save();
  if (backFins) ctx.translate(-L * 0.18, 0);
  ctx.fillStyle = look.fin;
  ctx.beginPath();
  const dorsalH = look.shape === 'perch' || look.shape === 'grouper' ? H * 0.42 : H * 0.28;
  if (look.shape === 'shark') {
    // Tall triangular dorsal and a long pectoral, the shark outline.
    ctx.moveTo(L * 0.1, -H * 0.46);
    ctx.quadraticCurveTo(L * 0.02, -H * 1.1, -L * 0.06, -H * 1.25);
    ctx.quadraticCurveTo(-L * 0.06, -H * 0.8, -L * 0.1, -H * 0.42);
    ctx.closePath();
    ctx.moveTo(L * 0.2, H * 0.4);
    ctx.quadraticCurveTo(L * 0.08, H * 0.9, -L * 0.02, H * 1.05);
    ctx.quadraticCurveTo(L * 0.06, H * 0.6, L * 0.06, H * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
  }
  ctx.moveTo(L * 0.16, -H * 0.5);
  ctx.quadraticCurveTo(L * 0.02, -H * 0.5 - dorsalH * 1.1, -L * 0.2, -H * 0.42 - dorsalH * 0.3);
  ctx.lineTo(-L * 0.24, -H * 0.36);
  ctx.closePath();
  ctx.fill();
  if (look.shape === 'perch' || look.shape === 'grouper') {
    ctx.strokeStyle = look.patternColor;
    ctx.globalAlpha *= 0.5;
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i += 1) {
      const fx = L * 0.14 - i * L * 0.07;
      ctx.beginPath();
      ctx.moveTo(fx, -H * 0.48);
      ctx.lineTo(fx - L * 0.02, -H * 0.5 - dorsalH * (0.9 - i * 0.1));
      ctx.stroke();
    }
    ctx.globalAlpha /= 0.5;
  }
  ctx.beginPath();
  ctx.moveTo(-L * 0.06, H * 0.48);
  ctx.quadraticCurveTo(-L * 0.18, H * 0.5 + H * 0.3, -L * 0.28, H * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Body, shaded from back to belly.
  bodyPath(ctx, look.shape, L, H);
  const grad = ctx.createLinearGradient(0, -H * 0.5, 0, H * 0.5);
  grad.addColorStop(0, look.back);
  grad.addColorStop(0.55, mixHalf(look.back, look.belly));
  grad.addColorStop(1, look.belly);
  ctx.fillStyle = grad;
  if (look.glass) ctx.globalAlpha *= 0.7;
  ctx.fill();
  ctx.save();
  ctx.clip();
  drawMarkings(ctx, look, L, H);
  if (look.shape === 'arapaima' && look.pattern !== 'none') {
    // The red-edged rear third that gives the giant its name on the river.
    const red = ctx.createLinearGradient(-L * 0.05, 0, -L * 0.4, 0);
    red.addColorStop(0, 'rgba(168,53,42,0)');
    red.addColorStop(1, 'rgba(168,53,42,0.75)');
    ctx.fillStyle = red;
    ctx.fillRect(-L * 0.5, -H, L * 0.45, H * 2);
  }
  if (look.shape === 'shark') {
    // Seven gill slits behind the eye.
    ctx.strokeStyle = 'rgba(30,34,40,0.55)';
    ctx.lineWidth = Math.max(1, H * 0.035);
    for (let i = 0; i < 7; i += 1) {
      const gx = L * 0.3 - i * L * 0.022;
      ctx.beginPath();
      ctx.moveTo(gx, -H * 0.18);
      ctx.quadraticCurveTo(gx - L * 0.012, 0, gx, H * 0.18);
      ctx.stroke();
    }
  }
  // A soft sheen along the flank.
  const sheen = ctx.createLinearGradient(0, -H * 0.4, 0, H * 0.1);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.18)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-L * 0.5, -H * 0.3, L, H * 0.3);
  ctx.restore();
  if (look.glass) ctx.globalAlpha /= 0.7;

  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 1;
  bodyPath(ctx, look.shape, L, H);
  ctx.stroke();

  // Gill line, pectoral fin, mouth and eye.
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  if (look.shape !== 'shark') {
    ctx.beginPath();
    ctx.arc(L * 0.3, 0, H * 0.34, -1.1, 1.1);
    ctx.stroke();
  }
  ctx.fillStyle = look.fin;
  ctx.globalAlpha *= 0.85;
  ctx.beginPath();
  ctx.moveTo(L * 0.22, H * 0.08);
  ctx.quadraticCurveTo(L * 0.1, H * 0.22 + Math.sin(phase * 1.3) * 3, L * 0.06, H * 0.3);
  ctx.quadraticCurveTo(L * 0.14, H * 0.12, L * 0.22, H * 0.08);
  ctx.fill();
  ctx.globalAlpha /= 0.85;
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  const jaw = look.shape === 'pike' ? L * 0.14 : look.shape === 'grouper' || look.shape === 'piranha' ? L * 0.1 : L * 0.05;
  ctx.moveTo(L * 0.5, H * 0.1);
  ctx.lineTo(L * 0.5 - jaw, H * 0.14);
  ctx.stroke();
  const eyeR = Math.max(2, H * (look.shape === 'ribbon' ? 0.42 : 0.14));
  ctx.fillStyle = '#f6f3e8';
  ctx.beginPath();
  ctx.arc(L * 0.38, -H * 0.1, eyeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0d0f14';
  ctx.beginPath();
  ctx.arc(L * 0.385, -H * 0.1, eyeR * 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(L * 0.39, -H * 0.13, eyeR * 0.22, 0, Math.PI * 2);
  ctx.fill();

  if (look.shape === 'gar') {
    // The long toothy beak, ahead of the eye.
    ctx.fillStyle = look.back;
    ctx.beginPath();
    ctx.moveTo(L * 0.46, -H * 0.18);
    ctx.lineTo(L * 0.72, -H * 0.04);
    ctx.lineTo(L * 0.72, H * 0.06);
    ctx.lineTo(L * 0.46, H * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.moveTo(L * 0.47, H * 0.03);
    ctx.lineTo(L * 0.72, H * 0.01);
    ctx.stroke();
    ctx.fillStyle = '#f4f0e0';
    for (let i = 0; i < 7; i += 1) {
      const tx = L * (0.5 + i * 0.03);
      ctx.beginPath();
      ctx.moveTo(tx, H * 0.02);
      ctx.lineTo(tx + 1.5, H * 0.08);
      ctx.lineTo(tx + 3, H * 0.02);
      ctx.fill();
    }
  }
  if (look.shape === 'piranha') {
    // The underbite and its row of triangle teeth.
    ctx.fillStyle = '#f4f0e0';
    for (let i = 0; i < 4; i += 1) {
      const tx = L * (0.4 + i * 0.025);
      ctx.beginPath();
      ctx.moveTo(tx, H * 0.12);
      ctx.lineTo(tx + L * 0.012, H * 0.04);
      ctx.lineTo(tx + L * 0.024, H * 0.12);
      ctx.fill();
    }
  }
  if (look.pattern === 'glow') {
    // The grouper's own lantern: a lure on a stalk over its brow.
    ctx.strokeStyle = look.fin;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(L * 0.32, -H * 0.42);
    ctx.quadraticCurveTo(L * 0.5, -H * 0.95, L * 0.62, -H * 0.62);
    ctx.stroke();
    glowDot(ctx, L * 0.62, -H * 0.6, 4 + Math.sin(phase * 0.7) * 1, look.patternColor);
  }
}

function drawMarkings(ctx, look, L, H) {
  ctx.fillStyle = look.patternColor;
  ctx.strokeStyle = look.patternColor;
  switch (look.pattern) {
    case 'bars':
      ctx.globalAlpha *= 0.55;
      for (let i = 0; i < 6; i += 1) {
        const bx = L * 0.22 - i * L * 0.11;
        ctx.beginPath();
        ctx.moveTo(bx, -H);
        ctx.quadraticCurveTo(bx - L * 0.04, 0, bx + L * 0.01, H * 0.25);
        ctx.lineTo(bx - L * 0.04, H * 0.25);
        ctx.quadraticCurveTo(bx - L * 0.08, 0, bx - L * 0.045, -H);
        ctx.fill();
      }
      ctx.globalAlpha /= 0.55;
      break;
    case 'spots':
    case 'freckles': {
      const big = look.pattern === 'spots';
      ctx.globalAlpha *= big ? 0.7 : 0.55;
      let s = 7;
      for (let i = 0; i < (big ? 18 : 34); i += 1) {
        s = (s * 9301 + 49297) % 233280;
        const px = (s / 233280 - 0.5) * L * 0.85;
        s = (s * 9301 + 49297) % 233280;
        const py = (s / 233280 - 0.65) * H * 0.9;
        ctx.beginPath();
        ctx.ellipse(px, py, big ? L * 0.025 : L * 0.012, big ? H * 0.06 : H * 0.03, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha /= big ? 0.7 : 0.55;
      break;
    }
    case 'stripe':
      ctx.globalAlpha *= 0.75;
      ctx.lineWidth = Math.max(1.5, H * 0.08);
      for (const off of [-0.12, 0.08]) {
        ctx.beginPath();
        ctx.moveTo(L * 0.45, H * off);
        ctx.bezierCurveTo(L * 0.2, H * (off - 0.15), -L * 0.1, H * (off + 0.12), -L * 0.4, H * off);
        ctx.stroke();
      }
      ctx.globalAlpha /= 0.75;
      break;
    case 'waves':
      ctx.globalAlpha *= 0.8;
      ctx.lineWidth = Math.max(1, H * 0.05);
      for (let i = 0; i < 9; i += 1) {
        const wx = L * 0.25 - i * L * 0.07;
        ctx.beginPath();
        ctx.moveTo(wx, -H * 0.5);
        ctx.quadraticCurveTo(wx - L * 0.05, -H * 0.3, wx, -H * 0.08);
        ctx.stroke();
      }
      ctx.globalAlpha /= 0.8;
      break;
    case 'scales':
      ctx.globalAlpha *= 0.35;
      ctx.lineWidth = 1;
      for (let row = -3; row <= 3; row += 1) {
        for (let col = 0; col < 9; col += 1) {
          const sx = L * 0.28 - col * L * 0.075 + (row % 2) * L * 0.035;
          const sy = row * H * 0.13;
          ctx.beginPath();
          ctx.arc(sx, sy, L * 0.04, Math.PI * 0.6, Math.PI * 1.4);
          ctx.stroke();
        }
      }
      ctx.globalAlpha /= 0.35;
      break;
    case 'glow':
      for (let i = 0; i < 7; i += 1) {
        glowDot(ctx, L * 0.25 - i * L * 0.08, H * 0.18 + (i % 2) * H * 0.08, 2.2, look.patternColor);
      }
      break;
    default:
      break;
  }
}

function drawEel(ctx, look, L, H, phase) {
  const segments = 26;
  const points = [];
  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const px = L * 0.5 - t * L;
    const py = Math.sin(phase - t * 5) * H * 1.3 * t;
    points.push([px, py, H * (0.5 - 0.42 * t * t) * 1.1]);
  }
  // The frilled spine fin along the back.
  ctx.fillStyle = look.fin;
  ctx.globalAlpha *= 0.85;
  ctx.beginPath();
  points.forEach(([px, py, w], i) => {
    const fy = py - w - H * 0.35 * Math.sin(i * 1.2) ** 2;
    if (i === 0) ctx.moveTo(px, py - w);
    else ctx.lineTo(px, fy);
  });
  for (let i = points.length - 1; i >= 0; i -= 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.fill();
  ctx.globalAlpha /= 0.85;
  // Body as a tapering ribbon.
  ctx.beginPath();
  points.forEach(([px, py, w], i) => (i === 0 ? ctx.moveTo(px, py - w) : ctx.lineTo(px, py - w)));
  for (let i = points.length - 1; i >= 0; i -= 1) ctx.lineTo(points[i][0], points[i][1] + points[i][2]);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, -H, 0, H);
  grad.addColorStop(0, look.back);
  grad.addColorStop(1, look.belly);
  ctx.fillStyle = grad;
  ctx.fill();
  // A rounded snout instead of a cut-off end, with a mouth line.
  const headW = points[0][2];
  ctx.beginPath();
  ctx.ellipse(L * 0.5, 0, headW * 0.9, headW, 0, -Math.PI / 2, Math.PI / 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = Math.max(1, H * 0.06);
  ctx.beginPath();
  ctx.moveTo(L * 0.5 + headW * 0.8, H * 0.12);
  ctx.lineTo(L * 0.4, H * 0.18);
  ctx.stroke();
  ctx.fillStyle = '#d9d2ff';
  ctx.beginPath();
  ctx.arc(L * 0.44, -H * 0.15, Math.max(1.8, H * 0.18), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(L * 0.445, -H * 0.15, Math.max(1, H * 0.1), 0, Math.PI * 2);
  ctx.fill();
}

function drawRay(ctx, look, L, phase) {
  const W = L * 0.5;
  const flap = Math.sin(phase) * W * 0.18;
  ctx.strokeStyle = look.back;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-L * 0.15, 0);
  ctx.quadraticCurveTo(-L * 0.4, Math.sin(phase * 0.7) * 6, -L * 0.62, 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(L * 0.42, 0);
  ctx.quadraticCurveTo(L * 0.1, -W * 0.5 - flap, -L * 0.18, -2);
  ctx.quadraticCurveTo(L * 0.1, W * 0.35 + flap * 0.4, L * 0.42, 0);
  const grad = ctx.createLinearGradient(0, -W * 0.5, 0, W * 0.3);
  grad.addColorStop(0, look.back);
  grad.addColorStop(1, look.belly);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.save();
  ctx.clip();
  drawMarkings(ctx, look, L * 0.8, W * 0.6);
  ctx.restore();
  ctx.fillStyle = '#e9e4d0';
  for (const dx of [0.22, 0.27]) {
    ctx.beginPath();
    ctx.arc(L * dx, -W * 0.08, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // The thorn row down the back.
  ctx.fillStyle = '#e8dcc0';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(L * 0.12 - i * L * 0.05, -W * 0.06 + i * 0.6, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function glowDot(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
  g.addColorStop(0, colour);
  g.addColorStop(0.3, colour + 'aa');
  g.addColorStop(1, colour + '00');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 4, 0, Math.PI * 2);
  ctx.fill();
}

function mixHalf(a, b) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift) => Math.round((((pa >> shift) & 255) + ((pb >> shift) & 255)) / 2);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
