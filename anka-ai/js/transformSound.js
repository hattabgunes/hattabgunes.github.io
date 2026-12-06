/**
 * Atomlar birlesirken sinematik transform sesi,
 * dagilirken ise ayni sesin matematiksel olarak tam tersini (reverse) uretir.
 */
export class TransformSoundEngine {
  constructor() {
    this.ctx = null;
    this.assembleBuffer = null;
    this.disperseBuffer = null;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.assembleBuffer) {
      this._buildBuffers();
    }
  }

  _buildBuffers() {
    const sampleRate = this.ctx.sampleRate || 44100;
    const duration = 1.05;
    const length = Math.floor(sampleRate * duration);

    const forward = this.ctx.createBuffer(2, length, sampleRate);
    const reversed = this.ctx.createBuffer(2, length, sampleRate);

    const ch0 = forward.getChannelData(0);
    const ch1 = forward.getChannelData(1);

    let phaseSub = 0;
    let phaseMid = 0;
    let phaseHigh = 0;
    let phaseLock = 0;
    let noiseLP = 0;
    let noiseLP2 = 0;

    for (let i = 0; i < length; i++) {
      const u = i / (length - 1); // 0.0 -> 1.0

      // 1) Derin davudi manyetik cekim (48 Hz -> 145 Hz)
      const subFreq = 48 + Math.pow(u, 2.1) * 97;
      phaseSub += (2 * Math.PI * subFreq) / sampleRate;

      // 2) Harmonik transform govdesi (110 Hz -> 310 Hz)
      const midFreq = 110 + Math.pow(u, 1.85) * 200;
      phaseMid += (2 * Math.PI * midFreq) / sampleRate;

      // 3) Kuantum / atomik kristal tınısı (260 Hz -> 620 Hz)
      const highFreq = 260 + Math.pow(u, 2.3) * 360 + Math.sin(u * 28) * 6;
      phaseHigh += (2 * Math.PI * highFreq) / sampleRate;

      // Yukselis zarfi: yavasca guclenip sonda kilitlenir
      const riseEnv = Math.pow(u, 1.55) * (1.0 - Math.max(0, (u - 0.92) / 0.08) * 0.65);

      // Yumusak filtrelenmis atom akisi hissi
      const white = Math.random() * 2 - 1;
      const cutoff = 0.015 + Math.pow(u, 2.0) * 0.14;
      noiseLP += cutoff * (white - noiseLP);
      noiseLP2 += cutoff * 0.8 * (noiseLP - noiseLP2);
      const atomAir = (noiseLP - noiseLP2 * 0.45) * Math.pow(u, 1.2) * 0.55;

      // Sonda (u > 0.80) tok manyetik kilitlenme darbesi
      let lockHit = 0;
      if (u > 0.80) {
        const k = (u - 0.80) / 0.20; // 0 -> 1
        const lockEnv = Math.sin(Math.min(1, k * 3.5) * Math.PI * 0.5) * Math.exp(-k * 5.2);
        const lockFreq = 92 - k * 48;
        phaseLock += (2 * Math.PI * lockFreq) / sampleRate;
        lockHit = Math.sin(phaseLock) * lockEnv * 0.65;
      }

      const subWave = Math.sin(phaseSub) * 0.48;
      const midWave = Math.sin(phaseMid) * 0.24 + Math.sin(phaseMid * 1.5) * 0.08;
      const highWave = Math.sin(phaseHigh) * 0.12;

      // Hafif stereo genislik
      const stereoSpin = Math.sin(u * 14.0) * 0.08;
      let sampleL = (subWave + midWave + highWave + atomAir) * riseEnv + lockHit;
      let sampleR =
        (subWave + Math.sin(phaseMid + 0.35) * 0.24 + Math.sin(phaseHigh - 0.45) * 0.12 + atomAir * (1 + stereoSpin)) *
          riseEnv +
        lockHit;

      // Bas ve son click onleyici yumusak kenar
      const fadeIn = Math.min(1, i / (sampleRate * 0.02));
      const fadeOut = Math.min(1, (length - 1 - i) / (sampleRate * 0.025));
      const edge = fadeIn * fadeOut;

      // Yumusak doygunluk (clipping olmadan dolgunluk)
      ch0[i] = Math.tanh(sampleL * 0.9) * 0.48 * edge;
      ch1[i] = Math.tanh(sampleR * 0.9) * 0.48 * edge;
    }

    // Tam tersi (reverse) buffer'i olustur
    const rev0 = reversed.getChannelData(0);
    const rev1 = reversed.getChannelData(1);
    for (let i = 0; i < length; i++) {
      const srcIdx = length - 1 - i;
      rev0[i] = ch1[srcIdx];
      rev1[i] = ch0[srcIdx];
    }

    this.assembleBuffer = forward;
    this.disperseBuffer = reversed;
  }

  play(type = 'assemble') {
    try {
      this._ensureContext();
      const buffer = type === 'disperse' ? this.disperseBuffer : this.assembleBuffer;
      if (!buffer) return;

      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      gain.gain.value = 0.85;

      src.buffer = buffer;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
      // Ses baslatilamazsa sessizce devam et
    }
  }
}
