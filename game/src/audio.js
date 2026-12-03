// audio.js — tiny procedural WebAudio sounds for MORPH TIDE. No audio files.
let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gainValue = 0.12, when = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const start = ac.currentTime + when;
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur);
}

export const sfx = {
  select() { tone(520, 0.06, "triangle", 0.06); },
  morph() { tone(660, 0.09, "triangle", 0.12); tone(880, 0.12, "sine", 0.1, 0.05); },
  shell() { tone(990, 0.1, "sine", 0.12); tone(1320, 0.16, "sine", 0.1, 0.07); },
  bad() { tone(180, 0.16, "sawtooth", 0.08); },
  hint() { tone(740, 0.1, "sine", 0.1); tone(740, 0.1, "sine", 0.08, 0.12); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "triangle", 0.12, i * 0.09)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.2, "triangle", 0.1, i * 0.11)); },
  toggleMute() { muted = !muted; return muted; },
  isMuted() { return muted; },
};
