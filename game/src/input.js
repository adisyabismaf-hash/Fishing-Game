// Keyboard and mouse, read into one small object each frame: which buttons are held now, and which
// were pressed or released since the last frame. Mouse positions are mapped into the 1280x720 frame.

import { VIEW } from './config.js';

const held = new Set();
let pressed = [];
let released = [];
const mouse = { x: VIEW.width / 2, y: VIEW.height / 2, down: false, clicked: false, wheel: 0 };
let onFirstGesture = null;

const GAME_KEYS = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab']);

export function bindInput(canvas, firstGesture) {
  onFirstGesture = firstGesture;
  const toFrame = (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
    mouse.y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
  };
  window.addEventListener('keydown', (event) => {
    if (GAME_KEYS.has(event.code)) event.preventDefault();
    gesture();
    if (!held.has(event.code)) pressed.push(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
    released.push(event.code);
  });
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('mousemove', toFrame);
  canvas.addEventListener('mousedown', (event) => {
    toFrame(event);
    gesture();
    if (event.button === 0) {
      mouse.down = true;
      mouse.clicked = true;
    }
  });
  window.addEventListener('mouseup', (event) => {
    if (event.button === 0) mouse.down = false;
  });
  canvas.addEventListener('wheel', (event) => {
    mouse.wheel += Math.sign(event.deltaY);
    event.preventDefault();
  }, { passive: false });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}

function gesture() {
  if (onFirstGesture) onFirstGesture();
}

/** A snapshot for this frame; clears the one-frame events. */
export function readInput() {
  const frame = {
    held: new Set(held),
    pressed: pressed.slice(),
    released: released.slice(),
    mouse: { ...mouse },
  };
  pressed = [];
  released = [];
  mouse.clicked = false;
  mouse.wheel = 0;
  return frame;
}

/** Helpers over a frame snapshot. */
export const isHeld = (frame, ...codes) => codes.some((c) => frame.held.has(c));
export const wasPressed = (frame, ...codes) => codes.some((c) => frame.pressed.includes(c));
export const wasReleased = (frame, ...codes) => codes.some((c) => frame.released.includes(c));

/** The cast/reel button: Space or the left mouse button. */
export const actionHeld = (frame) => frame.held.has('Space') || frame.mouse.down;
export const actionPressed = (frame) => frame.pressed.includes('Space') || frame.mouse.clicked;

/** An empty frame, for scripted scenes. */
export function emptyFrame() {
  return { held: new Set(), pressed: [], released: [], mouse: { x: 640, y: 360, down: false, clicked: false, wheel: 0 } };
}
