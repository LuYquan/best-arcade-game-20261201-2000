// VOID HARVEST — synthesized sound. One job: every beep, boom and bass note, no audio files.
let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try { ctx = new AC(); } catch { return; }
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}
export function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g); g.connect(master);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function noiseBurst(dur, vol, low) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filt = ctx.createBiquadFilter();
  filt.type = 'lowpass'; filt.frequency.value = low || 1200;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filt); filt.connect(g); g.connect(master);
  src.start(t);
}
export function sfxShoot() { tone(880, 0.08, 'square', 0.10, 320); }
export function sfxBoom() { noiseBurst(0.28, 0.35, 900); tone(120, 0.25, 'sine', 0.30, 40); }
export function sfxPickup(combo) { const f = 520 + Math.min(combo, 10) * 60; tone(f, 0.12, 'sine', 0.16); tone(f * 1.5, 0.14, 'sine', 0.10); }
export function sfxHit() { noiseBurst(0.4, 0.5, 600); tone(90, 0.4, 'sawtooth', 0.25, 30); }
export function sfxWave() { tone(392, 0.12, 'triangle', 0.18); setTimeout(() => tone(523, 0.16, 'triangle', 0.18), 110); }
export function sfxOver() { [330, 262, 196, 131].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.2), i * 170)); }

const BASS = [55, 0, 55, 65.4, 55, 0, 49, 58.3];
export function startMusic() {
  if (!ctx || musicTimer) return;
  musicTimer = setInterval(() => {
    if (muted) return;
    const f = BASS[musicStep % BASS.length];
    if (f) tone(f, 0.22, 'triangle', 0.14);
    if (musicStep % 4 === 2) tone(220, 0.1, 'square', 0.03);
    musicStep++;
  }, 210);
}
export function stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }

