// Splashes (droplets thrown up from the surface) and ripples (rings spreading on the water).

import { WATERLINE } from './config.js';

export function addSplash(state, x, y, count) {
  const { rng } = state;
  for (let i = 0; i < count; i += 1) {
    state.particles.push({
      x: x + rng.range(-6, 6),
      y,
      vx: rng.range(-70, 70),
      vy: rng.range(-210, -70),
      life: rng.range(0.5, 0.9),
      age: 0,
      size: rng.range(1.5, 3.5),
    });
  }
}

export function addRipple(state, x, strength = 1) {
  state.ripples.push({ x, age: 0, life: 1.4 + strength * 0.6, strength });
}

export function updateParticles(state, dt) {
  for (const p of state.particles) {
    p.age += dt;
    p.vy += 520 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life && p.y <= WATERLINE + 4);
  for (const r of state.ripples) r.age += dt;
  state.ripples = state.ripples.filter((r) => r.age < r.life);
}
