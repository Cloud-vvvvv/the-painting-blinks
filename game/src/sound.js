// Tiny WebAudio cues: a soft chime per find, a low thud per miss,
// a music-box arpeggio when a gallery is cleared. No audio files.

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export function playFind(combo, awake) {
  const base = 660 + Math.min(combo, 6) * 70;
  tone(base, 0, 0.28, "sine", 0.14);
  tone(base * 1.5, 0.07, 0.34, "sine", 0.1);
  if (awake) { tone(1318, 0.14, 0.5, "triangle", 0.12); tone(1760, 0.24, 0.6, "sine", 0.08); }
}

export function playMiss() {
  tone(140, 0, 0.3, "triangle", 0.16);
  tone(98, 0.05, 0.38, "sine", 0.14);
}

export function playHint() {
  tone(1046, 0, 0.2, "sine", 0.09);
  tone(1568, 0.1, 0.3, "sine", 0.07);
}

export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.13, 0.55, "triangle", 0.11));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.2, 0.5, "sine", 0.11));
}
