/**
 * Audio & Sound Effects Engine using Abby's uploaded birthday soundtrack:
 * /assets/aistudio/hbd_592ebc57.mp3
 *
 * No fallback substitute song is used—if the uploaded file fails to load,
 * an error state is exposed cleanly to the UI.
 */

export const UPLOADED_MUSIC_SRC = '/assets/aistudio/hbd_592ebc57.mp3';

type AudioListener = (state: {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  hasError: boolean;
}) => void;

class WorldAudioEngine {
  private audioEl: HTMLAudioElement | null = null;
  private sfxCtx: AudioContext | null = null;

  private isPlaying = false;
  private isMuted = false;
  private volume = 0.6;
  private hasError = false;
  private fadeTimer: number | null = null;
  private listeners = new Set<AudioListener>();

  public subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    const snapshot = this.getState();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  public getState() {
    return {
      isPlaying: this.isPlaying,
      isMuted: this.isMuted,
      volume: this.volume,
      hasError: this.hasError,
    };
  }

  private ensureAudioElement(): HTMLAudioElement {
    if (!this.audioEl) {
      const audio = new Audio(UPLOADED_MUSIC_SRC);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = this.isMuted ? 0 : this.volume;

      audio.addEventListener('play', () => {
        this.isPlaying = true;
        this.emit();
      });
      audio.addEventListener('pause', () => {
        this.isPlaying = false;
        this.emit();
      });
      audio.addEventListener('error', () => {
        this.hasError = true;
        this.isPlaying = false;
        this.emit();
      });

      this.audioEl = audio;
    }
    return this.audioEl;
  }

  private ensureSfxContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.sfxCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.sfxCtx = new AudioCtx();
    }
    if (this.sfxCtx.state === 'suspended') {
      void this.sfxCtx.resume().catch(() => {});
    }
    return this.sfxCtx;
  }

  private fadeAudioVolume(targetVol: number, durationMs = 450, onDone?: () => void) {
    const audio = this.ensureAudioElement();
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    const startVol = audio.volume;
    const steps = 15;
    const stepTime = Math.max(16, Math.floor(durationMs / steps));
    let currentStep = 0;

    this.fadeTimer = window.setInterval(() => {
      currentStep += 1;
      const t = currentStep / steps;
      audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (currentStep >= steps) {
        if (this.fadeTimer !== null) window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
        onDone?.();
      }
    }, stepTime);
  }

  public async startMusic(fadeIn = true) {
    const audio = this.ensureAudioElement();
    this.hasError = false;
    const target = this.isMuted ? 0 : this.volume;
    if (fadeIn) audio.volume = 0;

    try {
      await audio.play();
      this.isPlaying = true;
      this.emit();
      if (fadeIn) {
        this.fadeAudioVolume(target, 900);
      } else {
        audio.volume = target;
      }
    } catch {
      this.isPlaying = false;
      this.emit();
    }
  }

  public pauseMusic(fadeOut = true) {
    const audio = this.audioEl;
    if (!audio) return;
    if (!fadeOut) {
      audio.pause();
      return;
    }
    this.fadeAudioVolume(0, 320, () => {
      audio.pause();
    });
  }

  public duckMusic(ducked: boolean) {
    const audio = this.audioEl;
    if (!audio || !this.isPlaying || this.isMuted) return;
    this.fadeAudioVolume(ducked ? Math.min(this.volume, 0.16) : this.volume, 350);
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.audioEl) {
      this.audioEl.volume = muted ? 0 : this.volume;
    }
    this.emit();
  }

  public setVolume(nextVol: number) {
    this.volume = Math.max(0, Math.min(1, nextVol));
    if (this.audioEl && !this.isMuted) {
      this.audioEl.volume = this.volume;
    }
    this.emit();
  }

  private playTone(
    freq: number,
    durationSec: number,
    peak: number,
    type: OscillatorType = 'sine',
    delaySec = 0
  ) {
    if (this.isMuted) return;
    const ctx = this.ensureSfxContext();
    if (!ctx) return;

    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak * Math.max(0.25, this.volume), start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.04);
  }

  /** Mechanical pull-cord switch click + warm bulb power-on shimmer */
  public playSwitchClick() {
    if (this.isMuted) return;
    const ctx = this.ensureSfxContext();
    if (!ctx) return;

    // Crisp mechanical snap
    const bufferSize = Math.floor(ctx.sampleRate * 0.045);
    const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, ctx.currentTime);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45, ctx.currentTime);
    noise.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    noise.start();

    // Warm golden chord bloom
    this.playTone(392.0, 0.55, 0.1, 'triangle', 0.08);
    this.playTone(523.25, 0.65, 0.1, 'sine', 0.14);
    this.playTone(659.25, 0.75, 0.09, 'triangle', 0.2);
  }

  /** Playful balloon bounce */
  public playBalloonBounce() {
    if (this.isMuted) return;
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.12);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Sparkling star or fairy light touch */
  public playStarSparkle() {
    this.playTone(880, 0.3, 0.08, 'triangle', 0);
    this.playTone(1174.66, 0.35, 0.07, 'sine', 0.05);
    this.playTone(1567.98, 0.4, 0.06, 'triangle', 0.1);
  }

  /** Satin ribbon untie swoosh */
  public playRibbonUntie() {
    this.playTone(523.25, 0.3, 0.09, 'sine', 0);
    this.playTone(659.25, 0.35, 0.09, 'triangle', 0.06);
  }

  /** Gift box open fanfare */
  public playGiftOpen() {
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
      this.playTone(f, 0.75, 0.11, 'triangle', i * 0.065);
    });
  }

  /** Scene transition chime */
  public playSceneTransition() {
    this.playTone(587.33, 0.32, 0.07, 'sine', 0);
    this.playTone(880, 0.42, 0.06, 'triangle', 0.06);
  }

  /** Candle light shimmer */
  public playCandleLight() {
    this.playTone(523.25, 0.35, 0.09, 'sine', 0);
    this.playTone(783.99, 0.45, 0.08, 'triangle', 0.07);
  }

  /** Candle blow puff + grand celebration chord */
  public playBlowOutCelebration() {
    if (this.isMuted) return;
    const ctx = this.ensureSfxContext();
    if (!ctx) return;

    const bufferSize = Math.floor(ctx.sampleRate * 0.32);
    const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(700, ctx.currentTime);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, ctx.currentTime);
    noise.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    noise.start();

    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      this.playTone(f, 0.9, 0.13, 'triangle', 0.14 + i * 0.08);
    });
  }
}

export const audioEngine = new WorldAudioEngine();
