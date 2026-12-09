/**
 * Gercek zamanli Web Audio API alkis algilayici (1, 2 veya 3 alkis) ve ses seviyesi analizoru.
 * Pencere alt sekmeye alindiginda da calismaya devam etmesi icin setInterval kullanir.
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
    this.timerId = null;

    this.timeData = null;
    this.freqData = null;

    // Ayarlar
    this.sensitivity = 0.55; // 0.1 - 1.0
    this.mode = 'double';    // 'single' | 'double' | 'triple'

    // Algilama durumu
    this.noiseFloor = 0.02;
    this.lastPeakTime = 0;
    this.lastTriggerTime = 0;
    this.pendingClapTime = 0;
    this.clapStreak = 0;
    this.wasAboveThreshold = false;
    this.smoothedVoice = 0;
    this.speakingGuard = false;
  }

  getStream() {
    return this.stream;
  }

  getRequiredCount() {
    if (this.mode === 'triple') return 3;
    if (this.mode === 'double') return 2;
    return 1;
  }

  setSpeakingGuard(active) {
    this.speakingGuard = Boolean(active);
  }

  setSensitivity(value) {
    this.sensitivity = Math.max(0.1, Math.min(1.0, value));
  }

  setMode(mode) {
    if (mode === 'triple' || mode === 'double' || mode === 'single') {
      this.mode = mode;
    } else {
      this.mode = 'double';
    }
    this.pendingClapTime = 0;
    this.clapStreak = 0;
    this.onPendingClap(0, this.getRequiredCount());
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

      const req = this.getRequiredCount();
      this.onStatusChange('listening', `Mikrofon açık • Açmak için ${req} alkış bekleniyor`);

      if (this.timerId) clearInterval(this.timerId);
      this.timerId = setInterval(() => this._loop(), 28);
    } catch (err) {
      this.onStatusChange('error', `Mikrofon hatası: ${err.message}`);
      throw err;
    }
  }

  stop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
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

    // Yumusatilmis ses seviyesi
    this.smoothedVoice = this.smoothedVoice * 0.78 + Math.min(1, rms * 8.5) * 0.22;
    this.onLevel(this.smoothedVoice, peak);

    // Arka plan gurultusunu yavasca takip et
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

    const guardBoost = this.speakingGuard ? 0.18 : 0.0;
    const minPeakThreshold = 0.52 - this.sensitivity * 0.38 + guardBoost;
    const dynamicThreshold = Math.max(minPeakThreshold, this.noiseFloor * 3.4);

    const now = performance.now();
    const isImpulse = peak > dynamicThreshold && clapBandAvg > 0.14;

    if (isImpulse && !this.wasAboveThreshold) {
      if (now - this.lastPeakTime > 115) {
        this.lastPeakTime = now;
        this._handleClapCandidate(now, peak);
      }
    }

    this.wasAboveThreshold = isImpulse;

    // Coklu alkis zaman asimi kontrolu
    if (this.clapStreak > 0 && now - this.pendingClapTime > 850) {
      this.clapStreak = 0;
      this.pendingClapTime = 0;
      this.onPendingClap(0, this.getRequiredCount());
    }
  }

  _handleClapCandidate(now, strength) {
    if (now - this.lastTriggerTime < 900) return;

    const required = this.getRequiredCount();
    if (required === 1) {
      this.lastTriggerTime = now;
      this.clapStreak = 0;
      this.onClap({ count: 1, strength });
      return;
    }

    if (this.clapStreak === 0) {
      this.clapStreak = 1;
      this.pendingClapTime = now;
      this.onPendingClap(1, required);
      return;
    }

    const delta = now - this.pendingClapTime;
    if (delta >= 110 && delta <= 820) {
      this.clapStreak += 1;
      this.pendingClapTime = now;

      if (this.clapStreak >= required) {
        this.clapStreak = 0;
        this.pendingClapTime = 0;
        this.lastTriggerTime = now;
        this.onPendingClap(0, required);
        this.onClap({ count: required, strength });
      } else {
        this.onPendingClap(this.clapStreak, required);
      }
    } else {
      // Zaman penceresi disindaysa yeni seri baslat
      this.clapStreak = 1;
      this.pendingClapTime = now;
      this.onPendingClap(1, required);
    }
  }
}
