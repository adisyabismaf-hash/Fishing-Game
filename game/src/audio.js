// Every sound is synthesised here with the Web Audio API: no sound files, nothing loaded. The context
// starts on the first key or click (browsers block audio before that), and M mutes.

let ctx = null;
let master = null;
let muted = false;
let ambience = null;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startAmbience();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function noiseBuffer(seconds) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 12345;
  for (let i = 0; i < data.length; i += 1) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    data[i] = (seed / 0x7fffffff) * 2 - 1;
  }
  return buffer;
}

function tone(freq, endFreq, seconds, type = 'sine', gain = 0.3, delay = 0) {
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + seconds);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(amp).connect(master);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

function hiss(seconds, from, to, gain = 0.3, delay = 0) {
  const t0 = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(seconds);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(to, t0 + seconds);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  src.connect(filter).connect(amp).connect(master);
  src.start(t0);
}

/** Plays a named effect at `level` (0..1). */
export function play(name, level = 1) {
  if (!ctx || muted) return;
  const g = 0.35 * level;
  switch (name) {
    case 'whoosh': hiss(0.35, 2400, 500, g); break;
    case 'plop': tone(520, 140, 0.18, 'sine', g); hiss(0.25, 900, 300, g * 0.6, 0.02); break;
    case 'tick': tone(1400, 1100, 0.05, 'triangle', g * 0.5); break;
    case 'bite': tone(300, 90, 0.25, 'sine', g); hiss(0.3, 1200, 200, g * 0.8); break;
    case 'hook': tone(880, 1320, 0.12, 'square', g * 0.25); break;
    case 'reel': tone(1800 + Math.random() * 300, 1500, 0.03, 'square', g * 0.25); break;
    case 'surge': hiss(0.4, 600, 1800, g * 0.7); break;
    case 'snap': tone(2200, 300, 0.2, 'sawtooth', g * 0.5); hiss(0.2, 4000, 800, g); break;
    case 'land': hiss(0.5, 1500, 300, g); [523, 659, 784].forEach((f, i) => tone(f, f, 0.25, 'triangle', g * 0.5, 0.12 + i * 0.09)); break;
    case 'coin': tone(1046, 1046, 0.08, 'square', g * 0.25); tone(1568, 1568, 0.18, 'square', g * 0.25, 0.07); break;
    default: break;
  }
}

/** A quiet bed of lapping water and wind under everything. */
function startAmbience() {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(4);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const amp = ctx.createGain();
  amp.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.17;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.03;
  lfo.connect(lfoGain).connect(amp.gain);
  src.connect(filter).connect(amp).connect(master);
  src.start();
  lfo.start();
  ambience = src;
}

export function ambienceRunning() {
  return ambience !== null;
}
