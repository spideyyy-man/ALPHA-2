/**
 * ALPHA 2.0 — Original Physical Installation Sound Engine (Phase 5)
 *
 * Pure Web Audio procedural synthesis across all 6 required physical categories:
 *  1. Architectural assembly (deep structural timber & stone lock)
 *  2. Furniture installation (cushioned bouclé & walnut placement)
 *  3. Product movement (subtle air-displacement / machined alloy glide)
 *  4. Product landing (Sorbothane & stone mass-calibrated contact settle)
 *  5. Final room activation (warm 2700K harmonic acoustic bloom)
 *  6. Completed room atmosphere (ultra-quiet warm acoustic room floor)
 *
 * Muted by default. Zero copyrighted audio. Zero external file dependencies.
 */

class InstallationSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private ambienceSource: AudioBufferSourceNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;
  private listeners = new Set<() => void>();

  public isEnabled(): boolean {
    return this.enabled;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    this.listeners.forEach((fn) => fn());
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      try {
        this.ctx = new AudioCtx();
        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.value = -10;
        compressor.knee.value = 14;
        compressor.ratio.value = 4;
        compressor.attack.value = 0.005;
        compressor.release.value = 0.18;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0;
        this.masterGain.connect(compressor);
        compressor.connect(this.ctx.destination);

        // Pre-build 2-second smooth pink-ish noise buffer for tactile foley & room air
        const sampleRate = this.ctx.sampleRate;
        const length = sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, length, sampleRate);
        const data = buffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + white * 0.099046;
          b1 = 0.96300 * b1 + white * 0.2965164;
          b2 = 0.57000 * b2 + white * 1.0526913;
          data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
        }
        this.noiseBuffer = buffer;
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      const ctx = this.ensureContext();
      if (ctx && this.masterGain) {
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.75, now, 0.06);
        this.startRoomAmbience();
      }
    } else if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0, now, 0.05);
    }
    this.emit();
  }

  public toggle(): boolean {
    this.setEnabled(!this.enabled);
    if (this.enabled) {
      this.triggerUiTick();
    }
    return this.enabled;
  }

  private panNode(ctx: AudioContext, pan: number): AudioNode {
    if (!this.masterGain) return ctx.destination;
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      panner.connect(this.masterGain);
      return panner;
    }
    return this.masterGain;
  }

  /** 1. Architectural assembly: deep damped structural timber/stone alignment */
  public triggerArchitecturalLock(pan = 0, baseHz = 74): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const out = this.panNode(ctx, pan);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseHz * 1.28, now);
    osc.frequency.exponentialRampToValueAtTime(baseHz * 0.68, now + 0.34);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 190;

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  /** 2. Furniture installation: soft damped upholstery & smoked-walnut settle */
  public triggerFurnitureSettle(weightFactor = 1.0, pan = 0): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const out = this.panNode(ctx, pan);

    // Warm wood/floor body
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    const hz = 108 / Math.max(0.7, Math.min(1.4, weightFactor));
    osc.type = 'sine';
    osc.frequency.setValueAtTime(hz, now);
    osc.frequency.exponentialRampToValueAtTime(hz * 0.55, now + 0.22);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(0.13, now + 0.012);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

    osc.connect(oscGain);
    oscGain.connect(out);
    osc.start(now);
    osc.stop(now + 0.27);

    // Soft textile air brush
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 420;
    bp.Q.value = 1.4;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(0.045, now + 0.02);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(out);
    noise.start(now, Math.random() * 0.5, 0.2);
  }

  /** 3. Product movement: subtle precision air displacement along trajectory */
  public triggerProductGlide(pan = 0, centerHz = 380): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const out = this.panNode(ctx, pan);

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.6;
    bp.frequency.setValueAtTime(centerHz * 0.8, now);
    bp.frequency.exponentialRampToValueAtTime(centerHz * 1.35, now + 0.28);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(out);
    src.start(now, Math.random() * 0.6, 0.36);
  }

  /** 4. Product landing: Sorbothane & CNC alloy weighted contact settle */
  public triggerProductLand(massKg = 4.6, pan = 0): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const out = this.panNode(ctx, pan);

    const bodyHz = Math.max(58, Math.min(142, 138 - massKg * 5.2));

    // Weighted Sorbothane/stone contact thud
    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(bodyHz * 1.35, now);
    body.frequency.exponentialRampToValueAtTime(bodyHz * 0.65, now + 0.19);
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(0.15, now + 0.006);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    body.connect(bodyGain);
    bodyGain.connect(out);
    body.start(now);
    body.stop(now + 0.24);

    // Subtle machined aluminum micro-transient
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = 'triangle';
    chime.frequency.setValueAtTime(780 + (14 - Math.min(13, massKg)) * 28, now);
    chimeGain.gain.setValueAtTime(0.0001, now);
    chimeGain.gain.linearRampToValueAtTime(0.026, now + 0.003);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    chime.connect(chimeGain);
    chimeGain.connect(out);
    chime.start(now);
    chime.stop(now + 0.075);
  }

  /** 5. Final room activation: warm harmonic acoustic bloom as 2700K coves settle */
  public triggerRoomActivation(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const notes = [110.0, 164.81, 220.0, 277.18]; // Warm A2 major-add9 acoustic resonance

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(280, now);
    lp.frequency.exponentialRampToValueAtTime(620, now + 0.7);
    lp.frequency.exponentialRampToValueAtTime(240, now + 2.1);
    lp.connect(this.masterGain);

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;

      g.gain.setValueAtTime(0.0001, now + idx * 0.05);
      g.gain.linearRampToValueAtTime(0.042 / (idx * 0.4 + 1), now + 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

      osc.connect(g);
      g.connect(lp);
      osc.start(now + idx * 0.05);
      osc.stop(now + 2.3);
    });
  }

  /** 6. Completed room atmosphere: ultra-subtle warm residential room tone */
  private startRoomAmbience(): void {
    if (!this.ctx || !this.noiseBuffer || !this.masterGain || this.ambienceSource) return;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 155;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.018;

    src.connect(lp);
    lp.connect(gain);
    gain.connect(this.masterGain);
    src.start();

    this.ambienceSource = src;
    this.ambienceGain = gain;
  }

  /** Subtle tactile rotary click for finish swatch or preset selection */
  public triggerUiTick(pitch = 640): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, now + 0.032);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.035, now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.042);
  }

  /** Spatial acoustic Doppler sweep when diving through the Sound-Wave Portal */
  public triggerRouteVeil(direction: 'in' | 'out' = 'in'): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer || !this.masterGain) return;

    const now = ctx.currentTime;

    // 1. Harmonic standing-wave carrier sweep (55 Hz <-> 196 Hz resonant shimmer)
    const carrier = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const oscGain = ctx.createGain();
    carrier.type = 'sine';
    harmonic.type = 'triangle';

    const startHz = direction === 'in' ? 68 : 164;
    const peakHz = direction === 'in' ? 210 : 124;
    const endHz = direction === 'in' ? 92 : 62;

    carrier.frequency.setValueAtTime(startHz, now);
    carrier.frequency.exponentialRampToValueAtTime(peakHz, now + 0.34);
    carrier.frequency.exponentialRampToValueAtTime(endHz, now + 0.78);

    harmonic.frequency.setValueAtTime(startHz * 2.01, now);
    harmonic.frequency.exponentialRampToValueAtTime(peakHz * 2.0, now + 0.34);
    harmonic.frequency.exponentialRampToValueAtTime(endHz * 1.5, now + 0.78);

    const hFilter = ctx.createBiquadFilter();
    hFilter.type = 'lowpass';
    hFilter.frequency.setValueAtTime(420, now);
    hFilter.frequency.exponentialRampToValueAtTime(1150, now + 0.34);
    hFilter.frequency.exponentialRampToValueAtTime(260, now + 0.78);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(0.055, now + 0.16);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

    carrier.connect(hFilter);
    harmonic.connect(hFilter);
    hFilter.connect(oscGain);
    oscGain.connect(this.masterGain);
    carrier.start(now);
    harmonic.start(now);
    carrier.stop(now + 0.84);
    harmonic.stop(now + 0.84);

    // 2. Breathy acoustic wave air crest
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.4;
    bp.frequency.setValueAtTime(direction === 'in' ? 180 : 620, now);
    bp.frequency.exponentialRampToValueAtTime(direction === 'in' ? 840 : 210, now + 0.36);
    bp.frequency.exponentialRampToValueAtTime(160, now + 0.76);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(0.036, now + 0.22);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.76);

    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.masterGain);
    src.start(now, Math.random() * 0.4, 0.8);
  }
}

export const installationSound = new InstallationSoundEngine();

export function playRouteVeilCue(direction: 'in' | 'out' = 'in'): void {
  installationSound.triggerRouteVeil(direction);
}
