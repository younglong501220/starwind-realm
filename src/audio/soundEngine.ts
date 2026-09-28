/**
 * Web Audio Procedural Sound & BGM Synthesizer
 * Inspired by Joe Hisaishi's gentle orchestral and pentatonic fantasy compositions
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private bgmOscs: OscillatorNode[] = [];
  private bgmGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private isMuted: boolean = false;
  private currentTrack: string | null = null;
  private bgmTimer: number | null = null;
  private volume: number = 0.5;

  public init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      this.bgmGain.connect(this.masterGain);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // --- Sound Effects ---
  public playTone(freq: number, type: OscillatorType = 'sine', duration = 0.3, vol = 0.2, pitchBend?: number) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(freq, now);
      if (pitchBend) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(10, pitchBend), now + duration);
      }
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // AudioContext fallback
    }
  }

  // Shooting magic star bullet
  public playMagicShoot() {
    this.playTone(659.25, 'triangle', 0.18, 0.12, 880);
    setTimeout(() => {
      this.playTone(1046.5, 'sine', 0.2, 0.08);
    }, 40);
  }

  // Higgledy special swirl
  public playHiggledySkill() {
    const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    freqs.forEach((f, idx) => {
      setTimeout(() => {
        this.playTone(f, 'sine', 0.35, 0.15);
      }, idx * 60);
    });
  }

  // Hit sound
  public playHitSound(isPlayer = false) {
    if (isPlayer) {
      this.playTone(180, 'sawtooth', 0.25, 0.25, 60);
    } else {
      this.playTone(280, 'square', 0.12, 0.1, 140);
    }
  }

  // Dash / Glider gust
  public playDashSound() {
    this.playTone(400, 'triangle', 0.25, 0.15, 150);
  }

  // Gear click / puzzle solve
  public playGearClick() {
    this.playTone(800, 'triangle', 0.08, 0.15, 1200);
  }

  public playPuzzleSuccess() {
    const chord = [440, 554.37, 659.25, 880];
    chord.forEach((f) => {
      this.playTone(f, 'sine', 0.8, 0.15);
    });
  }

  // Victory fanfare
  public playVictoryFanfare() {
    const melody = [
      { f: 523.25, d: 0.18 }, // C5
      { f: 587.33, d: 0.18 }, // D5
      { f: 659.25, d: 0.25 }, // E5
      { f: 783.99, d: 0.35 }, // G5
      { f: 880.00, d: 0.25 }, // A5
      { f: 1046.5, d: 0.70 }, // C6
    ];
    melody.forEach((note, i) => {
      setTimeout(() => {
        this.playTone(note.f, 'triangle', note.d * 1.5, 0.2);
        this.playTone(note.f * 0.5, 'sine', note.d * 1.5, 0.1);
      }, i * 160);
    });
  }

  // --- Chapter BGM Generator (Synthesized melodic motifs) ---
  public playBGM(track: 'prologue' | 'wind_valley' | 'clocktower' | 'forest' | 'celestial' | 'ending') {
    if (this.currentTrack === track) return;
    this.stopBGM();
    this.currentTrack = track;
    this.init();
    if (this.isMuted) return;

    // Melody sequences in Hz
    // Ghibli style pentatonic and lyrical progressions
    let melody: number[] = [];
    let bassLine: number[] = [];
    let tempoMs = 500;
    let waveType: OscillatorType = 'triangle';

    switch (track) {
      case 'prologue':
        // Nostalgic, gentle waltz in C/Am (like Ni no Kuni / Castle in the Sky attic theme)
        melody = [523.25, 659.25, 783.99, 659.25, 880.00, 783.99, 659.25, 587.33, 523.25, 440.00, 523.25, 587.33];
        bassLine = [261.63, 261.63, 220.00, 220.00, 349.23, 349.23, 392.00, 392.00];
        tempoMs = 550;
        waveType = 'sine';
        break;
      case 'wind_valley':
        // Soaring, energetic wind glide melody in F major
        melody = [349.23, 440.00, 523.25, 698.46, 659.25, 523.25, 440.00, 523.25, 659.25, 783.99, 698.46, 523.25];
        bassLine = [174.61, 220.00, 261.63, 174.61];
        tempoMs = 380;
        waveType = 'triangle';
        break;
      case 'clocktower':
        // Clockwork rhythmic, playful steam brass in D minor
        melody = [587.33, 698.46, 880.00, 783.99, 587.33, 659.25, 698.46, 587.33, 523.25, 659.25, 783.99, 698.46];
        bassLine = [146.83, 220.00, 146.83, 174.61];
        tempoMs = 340;
        waveType = 'sawtooth';
        break;
      case 'forest':
        // Mystical, bioluminescent pentatonic bells in E minor
        melody = [659.25, 783.99, 880.00, 987.77, 1174.66, 987.77, 783.99, 659.25, 587.33, 659.25, 783.99, 587.33];
        bassLine = [164.81, 196.00, 220.00, 164.81];
        tempoMs = 450;
        waveType = 'sine';
        break;
      case 'celestial':
        // Grand, emotional climax in G/Em
        melody = [783.99, 987.77, 1174.66, 1318.51, 1174.66, 987.77, 880.00, 1046.50, 987.77, 783.99, 659.25, 783.99];
        bassLine = [196.00, 246.94, 220.00, 164.81];
        tempoMs = 420;
        waveType = 'triangle';
        break;
      case 'ending':
        // Peace, warm tears and sunrise
        melody = [523.25, 659.25, 783.99, 1046.50, 880.00, 783.99, 659.25, 523.25, 587.33, 659.25, 523.25];
        bassLine = [261.63, 220.00, 174.61, 196.00, 261.63];
        tempoMs = 600;
        waveType = 'sine';
        break;
    }

    let noteIdx = 0;
    let bassIdx = 0;

    const playStep = () => {
      if (this.currentTrack !== track || this.isMuted) return;

      const f = melody[noteIdx % melody.length];
      const bf = bassLine[bassIdx % bassLine.length];
      noteIdx++;
      if (noteIdx % 2 === 0) bassIdx++;

      // Play soft lead note
      this.playTone(f, waveType, (tempoMs / 1000) * 1.4, 0.08);

      // Play soft harmonic / bass note
      if (noteIdx % 2 === 1) {
        this.playTone(bf, 'sine', (tempoMs / 1000) * 2.2, 0.06);
      }

      this.bgmTimer = window.setTimeout(playStep, tempoMs);
    };

    playStep();
  }

  public stopBGM() {
    this.currentTrack = null;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const sound = new SoundEngine();
