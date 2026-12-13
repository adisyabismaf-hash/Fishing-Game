// Draws one whole frame in layers: sky, the water column and its fish, the surface, the boat with its
// rod and line, the depth gauge and HUD, then whichever screen is open on top.

import { VIEW, WATERLINE } from '../config.js';
import { skyAt } from '../clock.js';
import { drawSky, drawRain, drawMoonPath } from './sky.js';
import { drawUnderwater, drawSurface, drawDepthGauge } from './water.js';
import { drawFish } from './fish.js';
import { drawBoat, drawRodAndLine } from './angler.js';
import { drawHud } from './hud.js';
import { drawTitle, drawCatchCardPanel, drawShop, drawBag, drawJournal, drawLedger, drawTravelFade } from './panels.js';

export function drawScene(ctx, state) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, state);
  drawUnderwater(ctx, state);
  drawSchool(ctx, state);
  drawSurface(ctx, state);
  drawMoonPath(ctx, state);
  drawBoat(ctx, state);
  drawRodAndLine(ctx, state);
  drawRain(ctx, state);

  if (state.screen === 'title') {
    drawTitle(ctx, state);
    return;
  }
  drawDepthGauge(ctx, state, state.lure && state.phase !== 'flying' ? state.lure.y : null);
  drawHud(ctx, state);
  if (state.phase === 'landed') drawCatchCardPanel(ctx, state);
  if (state.screen === 'shop') drawShop(ctx, state);
  if (state.screen === 'bag') drawBag(ctx, state);
  if (state.screen === 'journal') drawJournal(ctx, state);
  if (state.screen === 'ledger') drawLedger(ctx, state);
  drawTravelFade(ctx, state);
}

/** Free fish fade with depth and darkness; the hooked one is drawn last, bright, with a wake of bubbles. */
function drawSchool(ctx, state) {
  const night = 1 - skyAt(state.minute).light;
  const free = state.fish.filter((f) => f.mode !== 'hooked').sort((a, b) => b.y - a.y);
  for (const fish of free) {
    const deep = (fish.y - WATERLINE) / (VIEW.height - WATERLINE);
    const alpha = Math.max(0.25, 0.95 - deep * 0.35 - night * 0.35);
    drawFish(ctx, fish.species, fish.kg, fish.x, fish.y, fish.facing, fish.phase, { alpha });
  }
  const hooked = state.hooked ? state.hooked.fish : null;
  if (night > 0.1) {
    ctx.fillStyle = `rgba(2, 6, 16, ${(night * 0.3).toFixed(3)})`;
    ctx.fillRect(0, WATERLINE, VIEW.width, VIEW.height - WATERLINE);
  }
  if (hooked) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 6; i += 1) {
      const k = ((state.time * 1.5 + i / 6) % 1);
      ctx.beginPath();
      ctx.arc(hooked.x - hooked.facing * (10 + i * 4), hooked.y - k * 50, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    const thrash = state.hooked.surge > 0 ? Math.sin(state.time * 25) * 0.25 : Math.sin(state.time * 6) * 0.08;
    drawFish(ctx, hooked.species, hooked.kg, hooked.x, hooked.y, hooked.facing, hooked.phase, { tilt: thrash - 0.15, shadow: true, zoom: 1.3 });
  }
}
