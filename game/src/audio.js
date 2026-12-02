// Lumen Moth — tiny synth sound engine. No audio files: every blip is WebAudio.
export function createSoundEngine() {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;
  const MELODY = [523, 587, 659, 784, 659, 587, 523, 440];

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.08, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    collect(combo) { tone(660 + Math.min(combo, 8) * 55, 0.14, 'sine', 0.09, 990 + Math.min(combo, 8) * 55); },
    petal() { tone(880, 0.22, 'triangle', 0.1, 1320); tone(1320, 0.18, 'sine', 0.06, 1760); },
    shoot() { tone(420, 0.08, 'square', 0.035, 210); },
    hit() { tone(220, 0.25, 'sawtooth', 0.09, 70); },
    waveClear() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.09), i * 90)); },
    gameOver() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.09), i * 160)); },
    startMusic() {
      if (musicTimer) return;
      musicTimer = setInterval(() => {
        if (muted) return;
        const f = MELODY[musicStep % MELODY.length];
        tone(f, 0.32, 'sine', 0.028);
        musicStep++;
      }, 340);
    },
    stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } },
  };
}
