class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainLevel = 0.08
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(gainLevel, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  public playWhoosh(heavy = false) {
    this.playTone(heavy ? 240 : 420, heavy ? 70 : 140, heavy ? 0.16 : 0.09, 'sine', 0.05);
  }

  public playSlash(isCrit = false) {
    if (isCrit) {
      this.playTone(620, 150, 0.15, 'sawtooth', 0.1);
      setTimeout(() => this.playTone(880, 320, 0.12, 'triangle', 0.08), 40);
    } else {
      this.playTone(390, 110, 0.11, 'sawtooth', 0.08);
    }
  }

  public playParryClang() {
    this.playTone(1120, 880, 0.14, 'square', 0.06);
    setTimeout(() => this.playTone(1580, 960, 0.18, 'triangle', 0.05), 25);
  }

  public playFireMagic() {
    this.playTone(220, 480, 0.18, 'sawtooth', 0.07);
    setTimeout(() => this.playTone(320, 90, 0.22, 'triangle', 0.08), 70);
  }

  public playHeal() {
    this.playTone(440, 660, 0.14, 'sine', 0.08);
    setTimeout(() => this.playTone(554, 880, 0.18, 'sine', 0.08), 80);
  }

  public playShield() {
    this.playTone(180, 260, 0.12, 'square', 0.06);
  }

  public playEnemyHit() {
    this.playTone(145, 58, 0.13, 'sawtooth', 0.08);
  }

  public playKO() {
    this.playTone(190, 55, 0.45, 'triangle', 0.11);
    setTimeout(() => this.playTone(110, 42, 0.55, 'sine', 0.1), 90);
  }

  public playChestUnlock() {
    this.playTone(440, 554, 0.12, 'triangle', 0.08);
    setTimeout(() => this.playTone(554, 659, 0.12, 'triangle', 0.08), 90);
    setTimeout(() => this.playTone(659, 880, 0.24, 'sine', 0.09), 180);
  }

  public playSelect() {
    this.playTone(320, 420, 0.07, 'sine', 0.05);
  }
}

export const soundFX = new SoundEngine();
