// Turkey Trot — sound: tiny synthesised effects on WebAudio, no audio
// files. Everything is guarded: no AudioContext exists until the first
// player gesture, and the muted flag silences it all.
export function createSound() {
  let ctx = null;
  let muted = false;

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

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
      gain.gain.setValueAtTime(vol, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur);
    } catch {
      // Sound is garnish; a failure here must never break the game.
    }
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      tone(420, 0.14, 'sine', 0.12, 760);
    },
    doubleJump() {
      tone(560, 0.12, 'sine', 0.1, 940);
    },
    collect() {
      tone(880, 0.07, 'triangle', 0.12);
      setTimeout(() => tone(1180, 0.09, 'triangle', 0.12), 60);
    },
    heal() {
      tone(660, 0.1, 'triangle', 0.12, 990);
      setTimeout(() => tone(990, 0.14, 'triangle', 0.12, 1320), 90);
    },
    stumble() {
      tone(180, 0.22, 'sawtooth', 0.14, 70);
    },
    caught() {
      tone(320, 0.5, 'sawtooth', 0.14, 90);
      setTimeout(() => tone(240, 0.5, 'sawtooth', 0.12, 70), 200);
    },
    escaped() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.14), i * 110));
    },
  };
}
