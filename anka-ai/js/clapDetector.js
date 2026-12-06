/**
 * Gercek zamanli Web Audio API alkis algilayici ve ses seviyesi analizoru.
 */
export class ClapDetector {
  constructor({ onClap, onPendingClap, onLevel, onStatusChange } = {}) {
    this.onClap = onClap || (() => {});
    this.onPendingClap = onPendingClap || (() => {});
    this.onLevel = onLevel || (() => {});
    this.onStatusChange = onStatusChange || (() => {});

    this.audioContext = null;
    this.analyser = null;
    this.stream = null;
    this.rafId = null;

    this.timeData = null;
    this.freqData = null;

    // Ayarlar
    this.sensitivity = 0.55; // 0.1 (cok hassas degil) - 1.0 (cok hassas)
    this.mode = 'double';    // Varsayilan: 'double' (2 alkis ile ac/kapa)

    // Algilama durumu
    this.noiseFloor = 0.02;
    this.lastPeakTime = 0;
    this.lastTriggerTime = 0;
    this.pendingClapTime = 0;
    this.wasAboveThreshold = false;
    this.smoothedVoice = 0;
    this.speakingGuard = false;
  }

  getStream() {
    return this.stream;
  }

  setSpeakingGuard(active) {
    this.speakingGuard = Boolean(active);
  }

  setSensitivity(value) {
    this.sensitivity = Math.max(0.1, Math.min(1.0, value));
  }

  setMode(mode) {
    this.mode = mode === 'double' ? 'double' : 'single';
    this.pendingClapTime = 0;
  }

  async start() {
    if (this.audioContext) return;

    this.onStatusChange('connecting', 'Mikrofon başlatılıyor...');
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
        },
        video: false,
      });

      this.audioContext = new AudioContext();
      const source = this.audioContext.createMediaStreamSource(this.stream);

      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.25;

      source.connect(this.analyser);

      this.timeData = new Float32Array(this.analyser.fftSize);
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.onStatusChange('listening', 'Mikrofon açık • 2 alkış bekleniyor');
      this._loop();
    } catch (err) {
      this.onStatusChange('error', `Mikrofon hatası: ${err.message}`);
      throw err;
    }
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.onStatusChange('stopped', 'Mikrofon kapalı');
  }

  _loop() {
    if (!this.analyser) return;

    this.analyser.getFloatTimeDomainData(this.timeData);
    this.analyser.getByteFrequencyData(this.freqData);

    // RMS ve Peak hesapla
    let sumSq = 0;
    let peak = 0;
    for (let i = 0; i < this.timeData.length; i++) {
      const v = Math.abs(this.timeData[i]);
      sumSq += v * v;
      if (v > peak) peak = v;
    }
    const rms = Math.sqrt(sumSq / this.timeData.length);

    // Yumusatilmis ses seviyesi (3D animasyon tepkisi icin)
    this.smoothedVoice = this.smoothedVoice * 0.78 + Math.min(1, rms * 8.5) * 0.22;
    this.onLevel(this.smoothedVoice, peak);

    // Arka plan gurultusunu yavasca takip et (ani sicrama yoksa)
    if (peak < this.noiseFloor * 2.2) {
      this.noiseFloor = this.noiseFloor * 0.96 + rms * 0.04;
    }

    // Alkis frekans bandi kontrolu (1 kHz - 7 kHz)
    const sampleRate = this.audioContext.sampleRate || 48000;
    const binHz = sampleRate / this.analyser.fftSize;
    const lowBin = Math.floor(1000 / binHz);
    const highBin = Math.min(this.freqData.length - 1, Math.floor(7000 / binHz));

    let clapBandSum = 0;
    for (let i = lowBin; i <= highBin; i++) {
      clapBandSum += this.freqData[i];
    }
    const clapBandAvg = clapBandSum / Math.max(1, highBin - lowBin + 1) / 255;

    // Hassasiyete gore dinamik esik (0.1 -> 0.48, 1.0 -> 0.12)
    // Anka konusurken hoparlor sesini alkis sanmamak icin esik hafif yukseltilir
    const guardBoost = this.speakingGuard ? 0.18 : 0.0;
    const minPeakThreshold = 0.52 - this.sensitivity * 0.38 + guardBoost;
    const dynamicThreshold = Math.max(minPeakThreshold, this.noiseFloor * 3.4);

    const now = performance.now();
    const isImpulse = peak > dynamicThreshold && clapBandAvg > 0.14;

    if (isImpulse && !this.wasAboveThreshold) {
      // Darbeler arasi minimum 120ms (tek alkis yankisini iki saymamak icin)
      if (now - this.lastPeakTime > 120) {
        this.lastPeakTime = now;
        this._handleClapCandidate(now, peak);
      }
    }

    this.wasAboveThreshold = isImpulse;

    // Cift alkis zaman asimi kontrolu
    if (this.mode === 'double' && this.pendingClapTime > 0 && now - this.pendingClapTime > 800) {
      this.pendingClapTime = 0;
      this.onPendingClap(false);
    }

    this.rafId = requestAnimationFrame(() => this._loop());
  }

  _handleClapCandidate(now, strength) {
    // Tetikleme sonrasi 900ms soguma suresi
    if (now - this.lastTriggerTime < 900) return;

    if (this.mode === 'single') {
      this.lastTriggerTime = now;
      this.onClap({ count: 1, strength });
      return;
    }

    // Double clap modu: 120ms - 780ms icinde ikinci alkis
    if (this.pendingClapTime === 0) {
      this.pendingClapTime = now;
      this.onPendingClap(true);
    } else {
      const delta = now - this.pendingClapTime;
      if (delta >= 120 && delta <= 780) {
        this.pendingClapTime = 0;
        this.lastTriggerTime = now;
        this.onPendingClap(false);
        this.onClap({ count: 2, strength });
      } else {
        this.pendingClapTime = now;
        this.onPendingClap(true);
      }
    }
  }
}
