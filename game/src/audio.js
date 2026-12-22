// audio.js — every sound is synthesized with WebAudio; the game ships no audio files.
// A low charcoal crackle under everything, short wooden clicks for touching
// objects, a metallic clunk for locks, and a small warm arpeggio for escaping.

let ctx = null;
let master = null;
let crackleTimer = 0;

export function ensureAudio(state) {
  if (ctx || state.muted) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startCrackle(state);
}

function tone(freq, dur, type = "sine", gain = 0.18, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, gain, filterFreq, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.9;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t);
}

function startCrackle(state) {
  const pop = () => {
    if (!ctx || state.muted) return;
    noiseBurst(0.03 + Math.random() * 0.05, 0.015 + Math.random() * 0.035, 900 + Math.random() * 2400);
    crackleTimer = setTimeout(pop, 90 + Math.random() * 650);
  };
  pop();
}

export function setMuted(state, muted) {
  state.muted = muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  if (muted) clearTimeout(crackleTimer);
  else if (ctx) startCrackle(state);
}

export const sfx = {
  touch() { tone(320, 0.07, "triangle", 0.10, 210); },
  pickup() { tone(520, 0.10, "triangle", 0.14, 760); noiseBurst(0.05, 0.05, 3200, 0.02); },
  paper() { noiseBurst(0.16, 0.10, 1800); },
  keypadBeep() { tone(880, 0.07, "square", 0.05); },
  dialTick() { noiseBurst(0.025, 0.10, 4200); },
  denied() { tone(150, 0.22, "sawtooth", 0.10, 110); tone(150, 0.22, "sawtooth", 0.08, 105, 0.16); },
  unlock() {
    noiseBurst(0.08, 0.22, 700);
    tone(196, 0.28, "triangle", 0.20, 147, 0.03);
    tone(784, 0.34, "sine", 0.14, null, 0.10);
    tone(1175, 0.42, "sine", 0.10, null, 0.18);
  },
  chain() { for (let i = 0; i < 5; i++) noiseBurst(0.05, 0.14, 2600 + i * 500, i * 0.07); },
  escape() {
    [392, 494, 587, 784, 988].forEach((f, i) => tone(f, 0.7, "triangle", 0.13, null, i * 0.13));
    noiseBurst(0.9, 0.05, 500, 0.1);
  },
};
