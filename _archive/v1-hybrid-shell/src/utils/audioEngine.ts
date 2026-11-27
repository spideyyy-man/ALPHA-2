/**
 * Proportional Web Audio API Narrative Soundtrack & Interactive Acoustic Engine.
 * - Starts only upon explicit user interaction (never forces audio).
 * - Zero-click exponential/target gain ramps + volume control.
 * - Smooth harmonic/filter/tempo shifts synchronized across Phase 01, Phase 02 Worlds, Sound Plaza & Studio.
 */
class AcousticEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private panner: StereoPannerNode | null = null;
  private padOscA: OscillatorNode | null = null;
  private padOscB: OscillatorNode | null = null;
  private padOscC: OscillatorNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private kickIntervalId: number | null = null;
  private nextKickTime = 0;
  private lastKickTime = -10;
  private beatBpm = 92;
  private kickGainLevel = 0.28;
  private volume = 0.7; // user-facing 0..1 slider value
  private isEnabled = false;
  private lastMoodKey = '';

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getEffectiveGain(): number {
    return Math.max(0.0001, Math.min(0.14, this.volume * 0.14));
  }

  private scheduleKickAt(time: number) {
    if (!this.ctx || !this.masterGain || this.kickGainLevel <= 0.02) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(112, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.34);

    gain.gain.setValueAtTime(this.kickGainLevel, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.36);
    this.lastKickTime = time;
  }

  private startBeatScheduler() {
    if (!this.ctx || this.kickIntervalId !== null) return;
    this.nextKickTime = this.ctx.currentTime + 0.06;

    this.kickIntervalId = window.setInterval(() => {
      if (!this.ctx || !this.isEnabled) return;
      const beatPeriod = 60 / Math.max(64, this.beatBpm);
      const lookahead = this.ctx.currentTime + 0.1;
      while (this.nextKickTime < lookahead) {
        this.scheduleKickAt(this.nextKickTime);
        this.nextKickTime += beatPeriod;
      }
    }, 30);
  }

  private stopBeatScheduler() {
    if (this.kickIntervalId !== null) {
      window.clearInterval(this.kickIntervalId);
      this.kickIntervalId = null;
    }
  }

  public start(baseModulationHz = 2.4): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (!this.masterGain) {
      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      this.analyser = ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.82;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.panner = ctx.createStereoPanner();
      this.panner.pan.setValueAtTime(0, ctx.currentTime);

      this.filter = ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(240 + baseModulationHz * 36, ctx.currentTime);
      this.filter.Q.setValueAtTime(2.2, ctx.currentTime);

      // Warm 3-voice harmonic bed (fundamental + fifth + octave shimmer)
      this.padOscA = ctx.createOscillator();
      this.padOscA.type = 'sine';
      this.padOscA.frequency.setValueAtTime(65.41, ctx.currentTime); // C2

      this.padOscB = ctx.createOscillator();
      this.padOscB.type = 'triangle';
      this.padOscB.frequency.setValueAtTime(98.0, ctx.currentTime); // G2

      this.padOscC = ctx.createOscillator();
      this.padOscC.type = 'sine';
      this.padOscC.frequency.setValueAtTime(196.0, ctx.currentTime); // G3 shimmer

      const voiceBGain = ctx.createGain();
      voiceBGain.gain.setValueAtTime(0.26, ctx.currentTime);
      const voiceCGain = ctx.createGain();
      voiceCGain.gain.setValueAtTime(0.14, ctx.currentTime);

      this.lfo = ctx.createOscillator();
      this.lfo.type = 'sine';
      this.lfo.frequency.setValueAtTime(baseModulationHz * 0.4, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(90, ctx.currentTime);

      this.lfo.connect(lfoGain);
      lfoGain.connect(this.filter.frequency);

      this.padOscA.connect(this.filter);
      this.padOscB.connect(voiceBGain);
      voiceBGain.connect(this.panner);
      this.padOscC.connect(voiceCGain);
      voiceCGain.connect(this.panner);
      this.panner.connect(this.filter);

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(ctx.destination);

      this.padOscA.start();
      this.padOscB.start();
      this.padOscC.start();
      this.lfo.start();
    }

    this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
    this.masterGain.gain.setTargetAtTime(
      this.getEffectiveGain(),
      ctx.currentTime,
      0.18
    );
    this.isEnabled = true;
    this.startBeatScheduler();
    return true;
  }

  public stop(): void {
    this.stopBeatScheduler();
    if (!this.ctx || !this.masterGain) {
      this.isEnabled = false;
      return;
    }
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.1);
    this.isEnabled = false;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (!this.ctx || !this.masterGain || !this.isEnabled) return;
    this.masterGain.gain.setTargetAtTime(
      this.getEffectiveGain(),
      this.ctx.currentTime,
      0.08
    );
  }

  /**
   * Evolves chord harmony, low-pass brightness, and groove tempo smoothly along scroll progress.
   */
  public syncNarrative(progress: number, stationId: string): void {
    if (!this.ctx || !this.isEnabled || !this.padOscA || !this.padOscB || !this.padOscC || !this.filter) {
      return;
    }

    let moodKey = stationId;
    let fA = 65.41; // C2
    let fB = 98.0; // G2
    let fC = 196.0; // G3
    let cutoff = 260;
    let bpm = 84;
    let kickAmt = 0.24;

    if (stationId === 'silence') {
      if (progress < 0.075) {
        moodKey = 'silence-home';
        fA = 65.41; fB = 98.0; fC = 196.0;
        cutoff = 210; bpm = 72; kickAmt = 0.08;
      } else {
        moodKey = 'silence-unfold';
        fA = 65.41; fB = 110.0; fC = 220.0; // open major ninth color
        cutoff = 360; bpm = 84; kickAmt = 0.2;
      }
    } else if (stationId === 'monolith') {
      fA = 73.42; fB = 110.0; fC = 220.0; // D2 - A2 flagship weight
      cutoff = 430; bpm = 92; kickAmt = 0.34;
    } else if (stationId === 'worlds') {
      if (progress < 0.38) {
        moodKey = 'world-explorer';
        fA = 87.31; fB = 130.81; fC = 261.63; // F2 - C3 coastal open air
        cutoff = 460; bpm = 94; kickAmt = 0.26;
      } else if (progress < 0.46) {
        moodKey = 'world-creator';
        fA = 77.78; fB = 116.54; fC = 233.08; // Eb2 - Bb2 jazz vinyl warmth
        cutoff = 520; bpm = 82; kickAmt = 0.22;
      } else if (progress < 0.54) {
        moodKey = 'world-social';
        fA = 98.0; fB = 146.83; fC = 293.66; // G2 - D3 rooftop energy
        cutoff = 680; bpm = 108; kickAmt = 0.44;
      } else {
        moodKey = 'world-sanctuary';
        fA = 65.41; fB = 98.0; fC = 196.0; // Deep cinema C2
        cutoff = 320; bpm = 76; kickAmt = 0.36;
      }
    } else if (stationId === 'exhibition') {
      fA = 69.3; fB = 103.83; fC = 207.65; // Sound Plaza museum poise
      cutoff = 410; bpm = 88; kickAmt = 0.22;
    } else {
      // Studio resolution
      fA = 73.42; fB = 110.0; fC = 246.94;
      cutoff = 440; bpm = 84; kickAmt = 0.18;
    }

    if (moodKey === this.lastMoodKey) return;
    this.lastMoodKey = moodKey;

    const now = this.ctx.currentTime;
    this.padOscA.frequency.setTargetAtTime(fA, now, 0.35);
    this.padOscB.frequency.setTargetAtTime(fB, now, 0.35);
    this.padOscC.frequency.setTargetAtTime(fC, now, 0.35);
    this.filter.frequency.setTargetAtTime(cutoff, now, 0.35);
    this.beatBpm = bpm;
    this.kickGainLevel = kickAmt;
  }

  public setFrequency(modulationHz: number): void {
    if (!this.ctx || !this.isEnabled || !this.lfo || !this.filter) return;
    const now = this.ctx.currentTime;
    this.lfo.frequency.setTargetAtTime(modulationHz * 0.4, now, 0.08);
    this.filter.frequency.setTargetAtTime(220 + modulationHz * 52, now, 0.08);
  }

  public setPan(v: number): void {
    if (!this.ctx || !this.panner) return;
    const clamped = Math.max(-1, Math.min(1, v));
    this.panner.pan.setTargetAtTime(clamped, this.ctx.currentTime, 0.05);
  }

  public getLevels(): {
    level: number;
    bass: number;
    mid: number;
    treble: number;
    kickAge: number;
  } {
    if (!this.ctx || !this.analyser || !this.freqData || !this.isEnabled) {
      return { level: 0, bass: 0, mid: 0, treble: 0, kickAge: 1 };
    }

    this.analyser.getByteFrequencyData(this.freqData);

    let bassSum = 0;
    for (let i = 1; i <= 5; i++) bassSum += this.freqData[i];
    const bass = bassSum / (5 * 255);

    let midSum = 0;
    for (let i = 6; i <= 28; i++) midSum += this.freqData[i];
    const mid = midSum / (23 * 255);

    let trebleSum = 0;
    for (let i = 29; i <= 72; i++) trebleSum += this.freqData[i];
    const treble = trebleSum / (44 * 255);

    const level = (bass + mid + treble) / 3;
    const kickAge = Math.max(
      0,
      Math.min(1, (this.ctx.currentTime - this.lastKickTime) / 0.65)
    );

    return { level, bass, mid, treble, kickAge };
  }

  public playClick(pitch = 680): void {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(
      pitch * 0.45,
      ctx.currentTime + 0.055
    );

    gain.gain.setValueAtTime(Math.max(0.01, this.volume * 0.05), ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.065);
  }

  public dispose(): void {
    this.stopBeatScheduler();
    try {
      this.padOscA?.stop();
      this.padOscB?.stop();
      this.padOscC?.stop();
      this.lfo?.stop();
      this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.panner = null;
    this.padOscA = null;
    this.padOscB = null;
    this.padOscC = null;
    this.filter = null;
    this.lfo = null;
    this.freqData = null;
    this.isEnabled = false;
    this.lastMoodKey = '';
  }
}

export const acousticEngine = new AcousticEngine();
