// Synthesized WebAudio sound effects for Orchard of Iron.
let audioContext = null;
function ensureContext() {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}
function playTone(frequency, durationSeconds, type, volume, slideTo) {
  const ctx = ensureContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(frequency, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + durationSeconds);
  gain.gain.setValueAtTime(volume || 0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationSeconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSeconds + 0.02);
}
export const sounds = {
  click() { playTone(660, 0.06, "triangle", 0.08); },
  playCard() { playTone(440, 0.1, "triangle", 0.1, 720); },
  hit() { playTone(180, 0.12, "sawtooth", 0.12, 70); },
  block() { playTone(300, 0.12, "square", 0.07, 240); },
  hurt() { playTone(220, 0.18, "sawtooth", 0.1, 90); },
  win() { playTone(523, 0.16, "triangle", 0.1); setTimeout(() => playTone(659, 0.16, "triangle", 0.1), 120); setTimeout(() => playTone(784, 0.24, "triangle", 0.1), 240); },
  lose() { playTone(392, 0.2, "triangle", 0.1, 300); setTimeout(() => playTone(262, 0.3, "triangle", 0.1, 180), 180); },
  reward() { playTone(880, 0.12, "sine", 0.09, 1174); },
  phaseShift() { playTone(140, 0.3, "sawtooth", 0.14, 60); setTimeout(() => playTone(98, 0.4, "square", 0.12, 49), 140); },
};
