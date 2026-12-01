// Synthesized garden sounds: birds, water, planting, harvest, coins.
// Web Audio only, no files. Gentle pentatonic music loop.

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let musicTimer = null;
  let beat = 0;

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.45;
      master.connect(ctx.destination);
    } catch { ctx = null; }
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain || 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  function noise(dur, gain, freq) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = freq || 1200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter).connect(g).connect(master);
    src.start(t);
  }

  function startMusic() {
    if (!ctx || musicTimer !== null) return;
    const notes = [262, 294, 330, 392, 440, 392, 330, 294];
    musicTimer = setInterval(() => {
      if (muted) return;
      tone(notes[beat % notes.length], 0.5, 'triangle', 0.06);
      if (beat % 8 === 4) { tone(1319, 0.08, 'sine', 0.05); setTimeout(() => tone(1568, 0.08, 'sine', 0.04), 90); }
      beat += 1;
    }, 480);
  }

  function stopMusic() {
    if (musicTimer !== null) clearInterval(musicTimer);
    musicTimer = null;
  }

  return {
    unlock, startMusic, stopMusic,
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.45; return muted; },
    isMuted() { return muted; },
    plant() { noise(0.1, 0.12, 600); tone(180, 0.12, 'sine', 0.1, 90); },
    water() { noise(0.35, 0.16, 1800); tone(520, 0.2, 'sine', 0.05, 340); },
    harvest() { tone(660, 0.09, 'sine', 0.14); setTimeout(() => tone(880, 0.12, 'sine', 0.14), 60); setTimeout(() => tone(1100, 0.16, 'sine', 0.12), 130); },
    coin() { tone(990, 0.07, 'square', 0.07); setTimeout(() => tone(1320, 0.12, 'square', 0.07), 55); },
    buy() { tone(740, 0.08, 'triangle', 0.12); setTimeout(() => tone(988, 0.12, 'triangle', 0.12), 70); },
    day() { tone(392, 0.18, 'triangle', 0.14); setTimeout(() => tone(523, 0.18, 'triangle', 0.14), 140); setTimeout(() => tone(659, 0.3, 'triangle', 0.14), 280); },
    wilt() { tone(300, 0.3, 'sawtooth', 0.08, 140); },
    over() { tone(523, 0.25, 'triangle', 0.16); setTimeout(() => tone(659, 0.25, 'triangle', 0.16), 200); setTimeout(() => tone(784, 0.5, 'triangle', 0.18), 400); },
  };
}
