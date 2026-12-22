// Synthesised WebAudio feedback — no assets, no network.
export function makeAudio() {
  let ac = null;
  const ctx = () => (ac ??= new (window.AudioContext || window.webkitAudioContext)());
  function tone(freq, dur = 0.12, type = "sine", gain = 0.08, delay = 0) {
    try {
      const a = ctx(), o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.value = freq;
      const t = a.currentTime + delay;
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur);
    } catch { /* audio is decoration */ }
  }
  return {
    tick: () => tone(660, 0.05, "square", 0.03),
    page: () => tone(320, 0.09, "triangle", 0.05),
    pickup: () => { tone(880, 0.1); tone(1320, 0.14, "sine", 0.07, 0.07); },
    unlock: () => { tone(196, 0.16, "square", 0.06); tone(523, 0.2, "triangle", 0.09, 0.1); tone(784, 0.26, "sine", 0.08, 0.2); },
    denied: () => tone(140, 0.18, "sawtooth", 0.05),
    reveal: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "sine", 0.06, i * 0.09)),
    win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, "triangle", 0.09, i * 0.13)),
  };
}
