class SoundService {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;
  
  // Music State
  public musicEnabled: boolean = true;
  private isPlaying: boolean = false;
  private currentStep: number = 0;
  private nextStepTime: number = 0;
  private timerID: number | undefined;
  private tempo: number = 120; // Faster, more exciting tempo
  private lookahead: number = 25.0; // ms
  private scheduleAheadTime: number = 0.1; // s
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;

  // Melody Pattern (32 steps = 2 bars of 16th notes)
  // 0 means rest, null means sustain (simplified here as rests for staccato feel)
  private melodyPattern = [
    // Bar 1: Heroic & Upbeat (C Major)
    523.25, 0, 659.25, 0, 783.99, 0, 523.25, 0, // C E G C (Arpeggio Up)
    880.00, 0, 783.99, 0, 659.25, 659.25, 783.99, 0, // A G E E G (Melody)
    
    // Bar 2: Funky Response
    392.00, 0, 493.88, 0, 523.25, 0, 587.33, 0, // G B C D (Climbing)
    659.25, 0, 523.25, 0, 392.00, 392.00, 523.25, 0  // E C G G C (Resolution)
  ];

  // Bass Pattern (Repeats every bar)
  private bassPattern = [
    130.81, null, 130.81, null, // C3
    155.56, null, 174.61, null, // Eb3, F3
    196.00, null, 196.00, null, // G3
    233.08, null, 196.00, 155.56 // Bb3, G3, Eb3
  ];

  constructor() {
    // We defer initialization to user interaction
  }

  public init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Master Compressor chain to make it sound punchy and professional
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-24, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(30, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(12, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.25, this.ctx.currentTime);
      
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.2; // Master Volume
      
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // --- Sound Effects (SFX) ---

  private playTone(
    freq: number, 
    type: OscillatorType, 
    duration: number, 
    volume: number = 0.1, 
    slideFreq: number | null = null
  ) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (slideFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideFreq, this.ctx.currentTime + duration);
    }

    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    // SFX bypass compressor for immediate snap, or connect to it. 
    // Connecting to destination directly avoids ducking the music too much.
    gain.connect(this.ctx.destination); 

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  public playClick() {
    this.playTone(800, 'sine', 0.05, 0.05);
  }

  public playHover() {
    this.playTone(400, 'triangle', 0.03, 0.02);
  }

  public playSuccess() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Cheerful "Ding-Ding!"
    [880, 1760].forEach((freq, i) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.frequency.setValueAtTime(freq, now + i * 0.15);
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.1, now + i * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        osc.start(now + i * 0.15);
        osc.stop(now + i * 0.15 + 0.3);
    });
  }

  public playError() {
    // Wobbly "Uh-oh" sound
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(100, now + 0.3);
    
    // Add wobble
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 10;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 20;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfo.start(now);
    lfo.stop(now + 0.3);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.3);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playLevelUp() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]; // C Major Sweep
    
    notes.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.05, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.4);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.4);
    });
  }

  public playPurchase() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    // Coin sound (B -> E high pitch)
    this.playTone(1200, 'sine', 0.1, 0.1, 2000);
  }

  public playLaser() {
    this.playTone(800, 'sawtooth', 0.15, 0.05, 100);
  }

  // --- Music Engine ---

  public toggleMusic(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.musicEnabled) {
      this.init();
      if (!this.isPlaying) {
        this.startMusic();
      }
    } else {
      this.stopMusic();
    }
  }

  private nextNote() {
    const secondsPerBeat = 60.0 / this.tempo;
    this.nextStepTime += 0.25 * secondsPerBeat; // 16th notes
    this.currentStep++;
    if (this.currentStep === 32) { // 32 steps (2 bars)
      this.currentStep = 0;
    }
  }

  private scheduleNote(step: number, time: number) {
    if (!this.ctx || !this.compressor) return;

    // 1. KICK (Beats 0, 4, 8, 12, etc.)
    if (step % 4 === 0) {
      this.triggerKick(time);
    }

    // 2. SNARE (Beats 4, 12 in every bar - steps 4, 12, 20, 28)
    if (step % 16 === 4 || step % 16 === 12) {
      this.triggerSnare(time);
    }

    // 3. HI-HAT (Off-beats, odd steps)
    if (step % 2 !== 0) {
      this.triggerHiHat(time, step % 4 === 1); // Accent certain hats
    }

    // 4. BASS (Funky Syncopation)
    const bassNote = this.bassPattern[step % 16]; // Loop 1 bar pattern
    if (bassNote) {
      this.triggerBass(time, bassNote);
    }

    // 5. LEAD MELODY
    const melodyNote = this.melodyPattern[step];
    if (melodyNote) {
      this.triggerLead(time, melodyNote);
    }
  }

  private triggerKick(time: number) {
    const osc = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);
    
    gain.gain.setValueAtTime(0.8, time); // Stronger kick
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);
    
    osc.connect(gain);
    gain.connect(this.compressor!);
    osc.start(time);
    osc.stop(time + 0.5);
  }

  private triggerSnare(time: number) {
    const osc = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();
    osc.type = 'triangle'; // Mixed with noise would be better but simple oscillator is fine for "chiptune"
    osc.frequency.setValueAtTime(200, time);
    osc.frequency.linearRampToValueAtTime(100, time + 0.1);
    
    gain.gain.setValueAtTime(0.4, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    
    osc.connect(gain);
    gain.connect(this.compressor!);
    osc.start(time);
    osc.stop(time + 0.15);
  }

  private triggerHiHat(time: number, accent: boolean) {
    const osc = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(accent ? 8000 : 10000, time);
    
    gain.gain.setValueAtTime(accent ? 0.15 : 0.05, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
    
    osc.connect(gain);
    gain.connect(this.compressor!); // Send to mix
    osc.start(time);
    osc.stop(time + 0.05);
  }

  private triggerBass(time: number, freq: number) {
    const osc = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    
    // Funky Envelope
    gain.gain.setValueAtTime(0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3); // Short and punchy

    osc.connect(gain);
    gain.connect(this.compressor!);
    osc.start(time);
    osc.stop(time + 0.3);
  }

  private triggerLead(time: number, freq: number) {
    const osc = this.ctx!.createOscillator();
    const gain = this.ctx!.createGain();
    osc.type = 'square'; // Classic NES sound
    osc.frequency.setValueAtTime(freq, time);
    
    // Vibrato effect
    const vibrato = this.ctx!.createOscillator();
    vibrato.frequency.value = 6; // 6Hz wobble
    const vibratoGain = this.ctx!.createGain();
    vibratoGain.gain.value = 5; // Width
    vibrato.connect(vibratoGain);
    vibratoGain.connect(osc.frequency);
    vibrato.start(time);
    vibrato.stop(time + 0.3);

    gain.gain.setValueAtTime(0.15, time);
    gain.gain.linearRampToValueAtTime(0.1, time + 0.1);
    gain.gain.linearRampToValueAtTime(0, time + 0.3); // Sustain slightly then fade

    osc.connect(gain);
    gain.connect(this.compressor!);
    osc.start(time);
    osc.stop(time + 0.3);
  }

  private scheduler() {
    if (!this.ctx) return;
    
    while (this.nextStepTime < this.ctx.currentTime + this.scheduleAheadTime) {
        this.scheduleNote(this.currentStep, this.nextStepTime);
        this.nextNote();
    }
    this.timerID = window.setTimeout(() => this.scheduler(), this.lookahead);
  }

  public startMusic() {
    if (this.isPlaying || !this.musicEnabled) return;
    this.init();
    if (!this.ctx) return;
    
    this.isPlaying = true;
    this.currentStep = 0;
    this.nextStepTime = this.ctx.currentTime + 0.1;
    this.scheduler();
  }

  public stopMusic() {
    this.isPlaying = false;
    if (this.timerID) {
      window.clearTimeout(this.timerID);
    }
  }
}

export const soundService = new SoundService();
