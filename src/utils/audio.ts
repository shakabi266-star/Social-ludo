// Web Audio API procedural sound & gentle royal ambient music engine for Royal Ludo
class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;

  public enabled: boolean = true;
  public masterVolume: number = 0.85;
  public musicVolume: number = 0.35;
  public diceVolume: number = 0.9;
  public moveVolume: number = 0.85;
  public buttonVolume: number = 0.7;
  public musicEnabled: boolean = false;
  public vibrationEnabled: boolean = true;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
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
  }

  private gainFor(channel: number): number {
    if (!this.enabled) return 0;
    return Math.max(0, Math.min(1, this.masterVolume * channel));
  }

  public syncFromSettings(opts: {
    masterVolume: number;
    musicVolume: number;
    diceVolume: number;
    moveVolume: number;
    buttonVolume: number;
    musicEnabled: boolean;
    vibration: boolean;
  }) {
    this.masterVolume = opts.masterVolume / 100;
    this.musicVolume = opts.musicVolume / 100;
    this.diceVolume = opts.diceVolume / 100;
    this.moveVolume = opts.moveVolume / 100;
    this.buttonVolume = opts.buttonVolume / 100;
    this.vibrationEnabled = opts.vibration;
    this.enabled = this.masterVolume > 0.01;

    if (opts.musicEnabled && !this.musicEnabled) {
      this.musicEnabled = true;
      this.startMusic();
    } else if (!opts.musicEnabled && this.musicEnabled) {
      this.musicEnabled = false;
      this.stopMusic();
    }
  }

  public vibrate(pattern: number | number[] = 18) {
    if (!this.vibrationEnabled) return;
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore unsupported devices
    }
  }

  // Gentle ambient royal pentatonic harp loop
  public startMusic() {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 392.0, 329.63];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.enabled || this.musicVolume <= 0.01) return;
      try {
        this.initCtx();
        if (!this.ctx) return;
        const vol = this.gainFor(this.musicVolume) * 0.08;
        if (vol <= 0.001) return;
        const freq = scale[this.musicStep % scale.length];
        this.musicStep++;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.9);
      } catch {
        // Ignore
      }
    }, 820);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playClick() {
    const vol = this.gainFor(this.buttonVolume) * 0.16;
    if (vol <= 0.002) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    } catch {
      // Ignore
    }
  }

  playDiceRoll() {
    this.vibrate([15, 25, 15]);
    const vol = this.gainFor(this.diceVolume) * 0.22;
    if (vol <= 0.002) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      for (let i = 0; i < 7; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = now + i * 0.075;
        osc.type = 'triangle';
        const freq = 175 + Math.random() * 240;
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.045);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.05);
      }
    } catch {
      // Ignore
    }
  }

  playDiceLand() {
    const vol = this.gainFor(this.diceVolume) * 0.24;
    if (vol <= 0.002) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.08);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } catch {
      // Ignore
    }
  }

  playHop(stepCount: number = 1) {
    this.vibrate(10);
    const vol = this.gainFor(this.moveVolume) * 0.2;
    if (vol <= 0.002) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const baseFreq = 440 + Math.min(stepCount * 16, 280);
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq + 90, now + 0.06);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    } catch {
      // Ignore
    }
  }

  playSixChime() {
    this.vibrate([25, 30, 35]);
    const vol = this.gainFor(this.diceVolume) * 0.2;
    if (vol <= 0.002) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = this.ctx.currentTime + idx * 0.06;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.25);
      });
    } catch {
      // Ignore
    }
  }

  playCapture() {
    this.vibrate([45, 30, 60]);
    const vol = this.gainFor(this.moveVolume) * 0.28;
    if (vol <= 0.002) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(360, now);
      osc1.frequency.exponentialRampToValueAtTime(65, now + 0.22);
      gain1.gain.setValueAtTime(vol, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc1.connect(gain1);
      gain1.connect(this.ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.23);

      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(160, now + 0.1);
      osc2.frequency.exponentialRampToValueAtTime(520, now + 0.35);
      gain2.gain.setValueAtTime(vol * 0.7, now + 0.1);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc2.connect(gain2);
      gain2.connect(this.ctx.destination);
      osc2.start(now + 0.1);
      osc2.stop(now + 0.36);
    } catch {
      // Ignore
    }
  }

  playSafeSpot() {
    const vol = this.gainFor(this.moveVolume) * 0.18;
    if (vol <= 0.002) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const notes = [659.25, 880, 1174.66];
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = this.ctx.currentTime + idx * 0.07;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.27);
      });
    } catch {
      // Ignore
    }
  }

  playHome() {
    this.vibrate([30, 40, 60]);
    const vol = this.gainFor(this.moveVolume) * 0.26;
    if (vol <= 0.002) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = this.ctx.currentTime + i * 0.055;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.5);
      });
    } catch {
      // Ignore
    }
  }

  playVictory() {
    this.vibrate([50, 40, 50, 40, 120]);
    const vol = this.gainFor(this.moveVolume) * 0.22;
    if (vol <= 0.002) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const melody = [
        { f: 523.25, d: 0.14 },
        { f: 659.25, d: 0.14 },
        { f: 783.99, d: 0.14 },
        { f: 1046.5, d: 0.36 },
        { f: 880, d: 0.14 },
        { f: 1046.5, d: 0.55 },
      ];
      let offset = 0;
      melody.forEach((note) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = this.ctx.currentTime + offset;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note.f, t);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + note.d);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + note.d + 0.02);
        offset += note.d * 0.85;
      });
    } catch {
      // Ignore
    }
  }

  playDefeat() {
    const vol = this.gainFor(this.moveVolume) * 0.18;
    if (vol <= 0.002) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const melody = [
        { f: 392.0, d: 0.22 },
        { f: 349.23, d: 0.22 },
        { f: 329.63, d: 0.22 },
        { f: 261.63, d: 0.5 },
      ];
      let offset = 0;
      melody.forEach((note) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = this.ctx.currentTime + offset;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note.f, t);
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + note.d);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + note.d + 0.02);
        offset += note.d * 0.92;
      });
    } catch {
      // Ignore
    }
  }
}

export const sound = new SoundEngine();
