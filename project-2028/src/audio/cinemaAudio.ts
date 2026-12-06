// Procedural Web Audio API Ambient Score + UI SFX + Documentary Narration Engine
// Zero copyrighted audio assets: 100% real-time Web Audio synthesis + SpeechSynthesis.

type Mood = 'mission' | 'analytical' | 'drive' | 'system' | 'triumph';

class CinemaAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private padFilter: BiquadFilterNode | null = null;
  private arpTimer: number | null = null;
  private musicEnabled = false;
  private sfxEnabled = true;
  private narrationEnabled = true;
  private currentMood: Mood = 'mission';
  private stepIndex = 0;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.22;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.28;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (enabled) {
      this.ensureContext();
      this.startAmbientScore();
    } else {
      this.stopAmbientScore();
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public setNarrationEnabled(enabled: boolean) {
    this.narrationEnabled = enabled;
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public setMood(mood: Mood) {
    if (this.currentMood === mood) return;
    this.currentMood = mood;
    if (this.musicEnabled && this.ctx && this.padOscs.length >= 3) {
      const chords: Record<Mood, [number, number, number]> = {
        mission: [65.41, 98.0, 146.83], // C2, G2, D3 (Csus2 wide cinematic)
        analytical: [73.42, 110.0, 164.81], // D2, A2, E3 (Dsus2 focused)
        drive: [82.41, 123.47, 164.81], // E2, B2, E3 (E5 pulse)
        system: [58.27, 87.31, 130.81], // Bb1, F2, C3 (warm futuristic)
        triumph: [65.41, 98.0, 164.81], // C2, G2, E3 (Cadd9 open resolution)
      };
      const freqs = chords[mood];
      const now = this.ctx.currentTime;
      this.padOscs.forEach((osc, i) => {
        if (freqs[i]) {
          osc.frequency.exponentialRampToValueAtTime(freqs[i], now + 1.4);
        }
      });
    }
  }

  private startAmbientScore() {
    if (!this.ctx || !this.musicGain || this.padOscs.length > 0) return;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    filter.Q.value = 1.2;
    filter.connect(this.musicGain);
    this.padFilter = filter;

    const baseFreqs = [65.41, 98.0, 146.83];
    this.padOscs = baseFreqs.map((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const oscGain = this.ctx!.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = idx === 1 ? -4 : idx === 2 ? 4 : 0;
      oscGain.gain.value = idx === 0 ? 0.42 : 0.2;
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      return osc;
    });

    // Subtle evolving documentary pulse arpeggio
    this.arpTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || !this.musicGain || this.ctx.state !== 'running') return;
      const scales: Record<Mood, number[]> = {
        mission: [261.63, 293.66, 392.0, 440.0, 523.25],
        analytical: [293.66, 329.63, 440.0, 523.25, 587.33],
        drive: [329.63, 392.0, 493.88, 587.33, 659.25],
        system: [233.08, 261.63, 349.23, 392.0, 523.25],
        triumph: [261.63, 329.63, 392.0, 493.88, 587.33],
      };
      const notes = scales[this.currentMood];
      const freq = notes[this.stepIndex % notes.length];
      this.stepIndex += 1;

      if (this.padFilter) {
        const sweep = 420 + Math.sin(this.stepIndex * 0.35) * 180;
        this.padFilter.frequency.setTargetAtTime(sweep, this.ctx.currentTime, 0.3);
      }

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.065, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 1.2);
    }, 850);
  }

  private stopAmbientScore() {
    if (this.arpTimer !== null) {
      clearInterval(this.arpTimer);
      this.arpTimer = null;
    }
    this.padOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore already stopped
      }
    });
    this.padOscs = [];
    this.padFilter = null;
  }

  public playSfx(type: 'click' | 'transition' | 'unlock' | 'achievement' | 'tick') {
    if (!this.sfxEnabled) return;
    this.ensureContext();
    if (!this.ctx || !this.sfxGain) return;

    const now = this.ctx.currentTime;
    if (type === 'click') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.055);
      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.065);
    } else if (type === 'tick') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, now);
      g.gain.setValueAtTime(0.05, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.035);
    } else if (type === 'transition') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(196, now);
      osc.frequency.exponentialRampToValueAtTime(392, now + 0.28);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.14, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.36);
    } else if (type === 'unlock' || type === 'achievement') {
      const notes = type === 'achievement' ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
      notes.forEach((f, idx) => {
        const osc = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        const t = now + idx * 0.075;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.exponentialRampToValueAtTime(0.14, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        osc.connect(g);
        g.connect(this.sfxGain!);
        osc.start(t);
        osc.stop(t + 0.35);
      });
    }
  }

  public speakCue(text: string, rate = 1.0) {
    if (!this.narrationEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => /en/i.test(v.lang) && /(Natural|Neural|Google|Aria|Guy|Daniel|Samantha)/i.test(v.name)) ||
        voices.find((v) => /en/i.test(v.lang));
      if (preferred) utter.voice = preferred;
      utter.rate = Math.min(1.25, Math.max(0.9, rate));
      utter.pitch = 0.96;
      utter.volume = 0.85;
      window.speechSynthesis.speak(utter);
    } catch {
      // SpeechSynthesis can silently fail on headless environments
    }
  }

  public stopNarration() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const cinemaAudio = new CinemaAudioEngine();
