// Procedural WebAudio: no files, no network. Every sound is a few oscillators
// and filtered noise, shaped to feel like harbor water and the bell above.

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    startSeaHush();
  } catch (e) { ctx = null; }
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, slideTo, delay) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, vol, delay) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + (delay || 0);
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = filterFreq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0);
}

// The constant hush of harbor water against the pier.
function startSeaHush() {
  if (!ctx) return;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; data[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const gain = ctx.createGain(); gain.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.11;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain); lfoGain.connect(gain.gain);
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(); lfo.start();
}

export const sfx = {
  cast() { noiseBurst(0.35, 1800, 0.12); tone(620, 0.3, 'sine', 0.05, 1180); },
  plip() { tone(880, 0.18, 'sine', 0.12, 320); noiseBurst(0.12, 2400, 0.08); },
  bite() { tone(1320, 0.12, 'triangle', 0.16); tone(1760, 0.16, 'triangle', 0.14, null, 0.09); },
  hookSet() { tone(220, 0.22, 'square', 0.07, 440); noiseBurst(0.2, 900, 0.14); },
  splash(big) { noiseBurst(big ? 0.7 : 0.35, big ? 700 : 1300, big ? 0.3 : 0.16); tone(big ? 140 : 260, 0.4, 'sine', 0.1, 60); },
  reelTick() { tone(1500 + Math.random() * 500, 0.04, 'square', 0.025); },
  strain() { tone(90, 0.3, 'sawtooth', 0.05, 70); },
  snap() { noiseBurst(0.15, 3200, 0.22); tone(1900, 0.25, 'sine', 0.1, 300); },
  cut() { noiseBurst(0.1, 4200, 0.18); tone(2400, 0.18, 'triangle', 0.08, 900); },
  land() { sfx.splash(true); [523, 659, 784].forEach((f, i) => tone(f, 0.35, 'triangle', 0.12, null, i * 0.09)); },
  coin() { tone(1568, 0.1, 'square', 0.06); tone(2093, 0.22, 'square', 0.06, null, 0.07); },
  buy() { sfx.coin(); tone(1047, 0.25, 'triangle', 0.1, null, 0.14); },
  bell() { [392, 587, 784, 1175].forEach((f, i) => tone(f, 1.6, 'sine', 0.14 - i * 0.025, null, i * 0.02)); },
  warn() { tone(466, 0.3, 'triangle', 0.12); tone(466, 0.3, 'triangle', 0.12, null, 0.36); },
  ui() { tone(740, 0.07, 'triangle', 0.06); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.6, 'triangle', 0.13, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.7, 'triangle', 0.12, null, i * 0.18)); },
};
