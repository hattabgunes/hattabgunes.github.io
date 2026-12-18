/* =========================================================
   Web Audio Synthesizer & Adaptive Dynamic Background Music
   Zero External Audio Assets Needed — Works 100% Offline
   ========================================================= */

const SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  // Dynamic Music State
  let musicEnabled = true;
  let musicPlaying = false;
  let musicMode = 'normal'; // 'normal' | 'danger'
  let musicTimer = null;
  let musicStep = 0;
  let musicGain = null;

  // Normal Calm Progression (4 chords x 8 steps = 32 steps, warm Cmaj7 -> Am7 -> Fmaj7 -> G6)
  const NORMAL_CHORDS = [
    { bass: 130.81, arp: [261.63, 329.63, 392.00, 493.88, 392.00, 329.63, 440.00, 392.00] },
    { bass: 110.00, arp: [220.00, 261.63, 329.63, 392.00, 329.63, 261.63, 329.63, 293.66] },
    { bass: 87.31,  arp: [174.61, 220.00, 261.63, 329.63, 261.63, 220.00, 293.66, 261.63] },
    { bass: 98.00,  arp: [196.00, 246.94, 293.66, 392.00, 329.63, 293.66, 246.94, 293.66] }
  ];

  // Danger Tension Progression (16-step A-minor / Phrygian urgent ostinato)
  const DANGER_BASS = [
    110.00, 110.00, 130.81, 123.47,
    110.00, 110.00, 146.83, 130.81,
    116.54, 116.54, 130.81, 116.54,
    110.00, 98.00,  87.31,  82.41
  ];
  const DANGER_ARP = [440.00, 523.25, 493.88, 587.33, 523.25, 466.16, 440.00, 659.25];

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function ensureMusicBus() {
    const c = ensureCtx();
    if (!c) return null;
    if (!musicGain) {
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2200;
      musicGain = c.createGain();
      musicGain.gain.value = 0.7;
      musicGain.connect(filter);
      filter.connect(c.destination);
    }
    return musicGain;
  }

  function tone(freq, duration, type = 'sine', volume = 0.14, delay = 0, slideTo = null) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function musicNote(freq, duration, type, volume, slideTo = null) {
    const bus = ensureMusicBus();
    if (!bus || !ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function scheduleNextStep() {
    clearTimeout(musicTimer);
    if (!musicPlaying || !enabled || !musicEnabled || document.hidden) return;

    let stepMs = 275;
    if (musicMode === 'danger') {
      stepMs = 185;
      const idx = musicStep % 16;
      musicNote(DANGER_BASS[idx], 0.14, 'sawtooth', 0.052);
      if (idx % 4 === 0) {
        musicNote(120, 0.12, 'sine', 0.085, 44);
      }
      if (idx % 2 === 1) {
        const arpFreq = DANGER_ARP[Math.floor(idx / 2) % DANGER_ARP.length];
        musicNote(arpFreq, 0.10, 'triangle', 0.036);
      }
    } else {
      stepMs = 275;
      const chordIdx = Math.floor(musicStep / 8) % NORMAL_CHORDS.length;
      const noteIdx = musicStep % 8;
      const chord = NORMAL_CHORDS[chordIdx];
      if (noteIdx % 4 === 0) {
        musicNote(chord.bass, 0.34, 'sine', 0.065);
      }
      musicNote(chord.arp[noteIdx], 0.22, 'triangle', 0.042);
    }

    musicStep = (musicStep + 1) % 32;
    musicTimer = setTimeout(scheduleNextStep, stepMs);
  }

  function startMusic(mode = 'normal') {
    musicMode = mode === 'danger' ? 'danger' : 'normal';
    musicPlaying = true;
    musicStep = 0;
    clearTimeout(musicTimer);
    if (enabled && musicEnabled && !document.hidden) {
      scheduleNextStep();
    }
  }

  function setMusicIntensity(mode) {
    const next = mode === 'danger' ? 'danger' : 'normal';
    if (musicMode === next) return;
    musicMode = next;
  }

  function stopMusic() {
    musicPlaying = false;
    clearTimeout(musicTimer);
    musicTimer = null;
  }

  function toggleMusic() {
    musicEnabled = !musicEnabled;
    if (!musicEnabled) {
      clearTimeout(musicTimer);
      musicTimer = null;
    } else {
      if (enabled) click();
      if (musicPlaying && enabled && !document.hidden) {
        scheduleNextStep();
      }
    }
    return musicEnabled;
  }

  function isMusicEnabled() {
    return musicEnabled;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearTimeout(musicTimer);
      musicTimer = null;
    } else if (musicPlaying && enabled && musicEnabled) {
      scheduleNextStep();
    }
  });

  /* ==================== SOUND EFFECTS ==================== */
  function click() {
    tone(520, 0.06, 'triangle', 0.1);
  }

  function swap() {
    tone(320, 0.08, 'sine', 0.09, 0, 460);
  }

  function invalid() {
    tone(190, 0.12, 'sawtooth', 0.08, 0, 140);
  }

  function match(combo = 1) {
    const base = 440 * Math.pow(1.12, Math.min(combo - 1, 6));
    tone(base, 0.14, 'triangle', 0.14, 0);
    tone(base * 1.25, 0.16, 'sine', 0.12, 0.05);
  }

  function pumpBlast() {
    tone(220, 0.28, 'sawtooth', 0.13, 0, 740);
    tone(520, 0.25, 'triangle', 0.12, 0.06, 980);
  }

  function pinPull() {
    tone(380, 0.11, 'triangle', 0.14, 0, 720);
    tone(660, 0.09, 'sine', 0.09, 0.08);
  }

  function waterDrain() {
    tone(480, 0.26, 'sine', 0.1, 0, 220);
  }

  function sizzle() {
    tone(180, 0.25, 'sawtooth', 0.11, 0, 90);
    tone(920, 0.18, 'square', 0.04, 0.03, 360);
  }

  function hammerSmash() {
    tone(140, 0.16, 'sawtooth', 0.16, 0, 55);
    tone(880, 0.14, 'triangle', 0.12, 0.03, 1320);
  }

  function shuffleChime() {
    [392, 523.25, 659.25].forEach((n, i) => tone(n, 0.12, 'triangle', 0.12, i * 0.05));
  }

  function win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.15, i * 0.09));
  }

  function lose() {
    const notes = [360, 310, 260, 195];
    notes.forEach((n, i) => tone(n, 0.22, 'sawtooth', 0.1, i * 0.1));
  }

  function toggle() {
    enabled = !enabled;
    if (!enabled) {
      clearTimeout(musicTimer);
      musicTimer = null;
    } else {
      click();
      if (musicPlaying && musicEnabled && !document.hidden) {
        scheduleNextStep();
      }
    }
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  return {
    click, swap, invalid, match, pumpBlast, pinPull, waterDrain, sizzle,
    hammerSmash, shuffleChime, win, lose, toggle, isEnabled,
    startMusic, setMusicIntensity, stopMusic, toggleMusic, isMusicEnabled
  };
})();
