/* =========================================================
   Web Audio Synthesizer — Zero External Audio Assets Needed
   ========================================================= */

const SoundFX = (() => {
  let ctx = null;
  let enabled = true;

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
    if (enabled) click();
    return enabled;
  }

  function isEnabled() {
    return enabled;
  }

  return { click, swap, invalid, match, pumpBlast, pinPull, waterDrain, sizzle, hammerSmash, shuffleChime, win, lose, toggle, isEnabled };
})();
