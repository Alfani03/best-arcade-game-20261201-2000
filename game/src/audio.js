// Original sound, synthesized live with WebAudio: no audio files, no
// network, nothing to download. Every effect is a short oscillator or
// filtered-noise envelope; the music is a quiet pentatonic loop the game
// steps through itself, so it costs no assets and never repeats a sample.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let musicTimer = 0;
  let musicStep = 0;
  // A slow, sleepy bass walk with a sparkle on top. Frequencies in Hz.
  const BASS = [110, 98, 87.31, 98, 110, 130.81, 98, 87.31];
  const SPARKLE = [440, 523.25, 659.25, 587.33, 523.25, 659.25, 783.99, 659.25];

  function ensure() {
    if (ctx) return ctx;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    try {
      const osc = ac.createOscillator();
      const amp = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
      amp.gain.setValueAtTime(gain, ac.currentTime);
      amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
      osc.connect(amp).connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur + 0.02);
    } catch {
      // Sound is garnish: a failed note never stops the game.
    }
  }

  function noise(dur, gain, freq) {
    const ac = ensure();
    if (!ac || muted) return;
    try {
      const len = Math.max(1, Math.floor(ac.sampleRate * dur));
      const buffer = ac.createBuffer(1, len, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      src.buffer = buffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = freq;
      const amp = ac.createGain();
      amp.gain.value = gain;
      src.connect(filter).connect(amp).connect(ac.destination);
      src.start();
    } catch {
      // See tone(): sound never stops the game.
    }
  }

  return {
    unlock() {
      const ac = ensure();
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    shoot() {
      tone(720, 0.09, 'square', 0.05, 340);
    },
    pop() {
      noise(0.12, 0.12, 900);
      tone(220, 0.12, 'triangle', 0.09, 90);
    },
    split() {
      tone(330, 0.1, 'triangle', 0.08, 660);
      tone(495, 0.12, 'triangle', 0.06, 990);
    },
    pickup() {
      tone(880, 0.1, 'sine', 0.08);
      setTimeout(() => tone(1318, 0.14, 'sine', 0.07), 70);
    },
    hurt() {
      tone(180, 0.35, 'sawtooth', 0.12, 55);
      noise(0.2, 0.1, 500);
    },
    waveClear() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => tone(f, 0.16, 'sine', 0.08), i * 90);
      });
    },
    gameOver() {
      [392, 311.13, 233.08, 155.56].forEach((f, i) => {
        setTimeout(() => tone(f, 0.3, 'triangle', 0.09), i * 160);
      });
    },
    dash() {
      noise(0.1, 0.06, 2400);
    },
    // Called every frame while playing: steps the quiet music loop.
    musicTick(dt) {
      if (muted) return;
      musicTimer -= dt;
      if (musicTimer > 0) return;
      musicTimer = 0.42;
      const i = musicStep % 8;
      musicStep += 1;
      tone(BASS[i], 0.4, 'sine', 0.035);
      if (i % 2 === 0) tone(SPARKLE[i], 0.3, 'sine', 0.02);
    },
  };
}
