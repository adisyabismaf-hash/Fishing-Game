// Boots Brinewick Cove: sizes the canvas to the window (the frame stays 1280x720 inside it), wires
// keyboard and mouse, and runs the fixed-step loop. With ?shot=<scene> it stages one of the
// screenshot scenes from shots.js instead and holds it still.

import { VIEW, STEP } from './config.js';
import { createState } from './state.js';
import { bindInput, readInput, emptyFrame } from './input.js';
import { updateGame } from './session.js';
import { stockSpot } from './school.js';
import { drawScene } from './draw/scene.js';
import { unlockAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const ratio = window.devicePixelRatio || 1;
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  const cssW = Math.floor(VIEW.width * scale);
  const cssH = Math.floor(VIEW.height * scale);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.floor(cssW * ratio);
  canvas.height = Math.floor(cssH * ratio);
  ctx.setTransform((cssW * ratio) / VIEW.width, 0, 0, (cssH * ratio) / VIEW.height, 0, 0);
}

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? Date.now() % 100000) || 1;
const shot = params.get('shot');
let state = createState(seed);

window.addEventListener('resize', fitCanvas);
fitCanvas();

if (shot) {
  state = stageShot(shot, seed);
  drawScene(ctx, state);
  document.body.dataset.ready = '1';
} else {
  stockSpot(state);
  bindInput(canvas, unlockAudio);
  // ?debug exposes the live state to the browser console, for play-testing.
  if (params.has('debug')) globalThis.cove = state;
  let last = performance.now();
  let carry = 0;
  let lastPhase = '';
  const frame = (now) => {
    carry = Math.min(0.25, carry + (now - last) / 1000);
    last = now;
    if (carry < STEP) {
      requestAnimationFrame(frame);
      return;
    }
    // Presses and clicks go to the first step of this frame only; held buttons last through all of them.
    let input = readInput();
    while (carry >= STEP) {
      updateGame(state, input, STEP);
      input = { ...emptyFrame(), held: input.held, mouse: { ...input.mouse, clicked: false, wheel: 0 } };
      carry -= STEP;
    }
    drawScene(ctx, state);
    const said = `${state.screen}:${state.phase}`;
    if (said !== lastPhase) {
      lastPhase = said;
      status.textContent = state.phase === 'bite' ? 'A fish is biting. Strike now.' : `${state.screen} ${state.phase}`;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
