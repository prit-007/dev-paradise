const CHEERFUL_GROOVES = {
  cheerful_studio: {
    bpm: 108,
    chords: [
      [261.63, 329.63, 392.0], // C
      [220.0, 261.63, 329.63], // Am
      [174.61, 220.0, 261.63], // F
      [196.0, 246.94, 293.66], // G
    ],
    melody: [523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 659.25, 783.99],
    bass: [130.81, 110.0, 87.31, 98.0],
    shaker: true,
  },
  morning_cheer: {
    bpm: 114,
    chords: [
      [293.66, 369.99, 440.0], // D
      [246.94, 293.66, 369.99], // Bm
      [196.0, 246.94, 293.66], // G
      [220.0, 277.18, 329.63], // A
    ],
    melody: [587.33, 739.99, 880.0, 739.99, 659.25, 587.33, 739.99, 880.0],
    bass: [146.83, 123.47, 98.0, 110.0],
    shaker: true,
  },
  coding_groove: {
    bpm: 96,
    chords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 349.23], // G6
      [164.81, 196.0, 246.94, 293.66], // Em7
      [220.0, 261.63, 329.63, 392.0], // Am7
    ],
    melody: [440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 493.88, 659.25],
    bass: [87.31, 98.0, 82.41, 110.0],
    shaker: true,
  },
  creative_bounce: {
    bpm: 102,
    chords: [
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [164.81, 196.0, 246.94, 293.66], // Em7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
      [146.83, 185.0, 220.0, 261.63], // D7
    ],
    melody: [587.33, 739.99, 783.99, 659.25, 587.33, 493.88, 587.33, 739.99],
    bass: [98.0, 82.41, 130.81, 146.83],
    shaker: false,
  },
  research_bright: {
    bpm: 92,
    chords: [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [196.0, 246.94, 293.66, 392.0], // G6
    ],
    melody: [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 523.25],
    bass: [130.81, 87.31, 146.83, 98.0],
    shaker: false,
  },
  coffee_bossa: {
    bpm: 112,
    chords: [
      [261.63, 329.63, 392.0, 440.0], // C6
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [196.0, 246.94, 293.66, 349.23], // G7
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
    ],
    melody: [659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 659.25, 783.99],
    bass: [130.81, 146.83, 98.0, 130.81],
    shaker: true,
  },
  campfire_jam: {
    bpm: 106,
    chords: [
      [196.0, 246.94, 293.66], // G
      [146.83, 185.0, 220.0], // D
      [164.81, 196.0, 246.94], // Em
      [130.81, 164.81, 196.0], // C
    ],
    melody: [392.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 392.0],
    bass: [98.0, 146.83, 82.41, 130.81],
    shaker: true,
  },
  night_chill: {
    bpm: 84,
    chords: [
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
      [196.0, 246.94, 293.66], // G
    ],
    melody: [440.0, 523.25, 659.25, 523.25, 493.88, 392.0, 440.0, 523.25],
    bass: [110.0, 87.31, 130.81, 98.0],
    shaker: false,
  },
};

export class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.warmFilter = null;
    this.delayNode = null;
    this.noiseBuffer = null;
    this.schedulerId = null;
    this.stepIndex = 0;
    this.htmlAudio = null;
    this.currentSrc = null;
    this.currentTrackId = null;
    this.currentPreset = null;
    this.enabled = false;
  }

  ensureContext() {
    if (this.ctx || typeof window === 'undefined') {
      return this.ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;

    const compressor = this.ctx.createDynamicsCompressor();
    this.warmFilter = this.ctx.createBiquadFilter();
    this.warmFilter.type = 'lowpass';
    this.warmFilter.frequency.value = 2400;
    this.warmFilter.Q.value = 0.6;

    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.28;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.24;
    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.28;

    this.warmFilter.connect(compressor);
    this.warmFilter.connect(this.delayNode);
    this.delayNode.connect(feedback);
    feedback.connect(this.delayNode);
    this.delayNode.connect(wetGain);
    wetGain.connect(compressor);

    compressor.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    // Pre-build short noise buffer for soft brush shaker
    const length = Math.floor(this.ctx.sampleRate * 0.06);
    this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }

    return this.ctx;
  }

  stopAllChannels() {
    this.stopMusicLoop();
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
  }

  stopMusicLoop() {
    if (this.schedulerId !== null) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    this.currentPreset = null;
  }

  playVoice(freq, type, peakGain, duration, attack = 0.015) {
    if (!this.ctx || !this.warmFilter || !this.enabled) {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(this.warmFilter);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  playBrushShaker() {
    if (!this.ctx || !this.warmFilter || !this.noiseBuffer || !this.enabled) {
      return;
    }
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 3400;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    src.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.warmFilter);
    src.start(now);
  }

  startMusicLoop(presetName = 'cheerful_studio') {
    const ctx = this.ensureContext();
    if (!ctx || !this.warmFilter) {
      return;
    }
    this.stopMusicLoop();

    const groove = CHEERFUL_GROOVES[presetName] ?? CHEERFUL_GROOVES.cheerful_studio;
    this.currentPreset = presetName;
    this.stepIndex = 0;

    // 8th-note cheerful step interval
    const stepMs = Math.round((60 / groove.bpm / 2) * 1000);

    const tick = () => {
      const bar = Math.floor(this.stepIndex / 8) % groove.chords.length;
      const beatInBar = this.stepIndex % 8;

      // Chord strum on beat 0 and gentle off-beat 4
      if (beatInBar === 0 || beatInBar === 4) {
        const chord = groove.chords[bar];
        const amp = beatInBar === 0 ? 0.048 : 0.028;
        for (const freq of chord) {
          this.playVoice(freq, 'triangle', amp, 0.9, 0.025);
        }
      }

      // Warm bass on beat 0 and 3
      if (beatInBar === 0 || beatInBar === 3) {
        this.playVoice(groove.bass[bar], 'sine', 0.09, 0.45, 0.012);
      }

      // Bright marimba/ukulele melody bounce
      if (beatInBar % 2 === 0 || beatInBar === 5) {
        const note = groove.melody[(this.stepIndex + bar) % groove.melody.length];
        this.playVoice(note, 'sine', 0.085, 0.42, 0.01);
        this.playVoice(note * 2, 'triangle', 0.018, 0.22, 0.008);
      }

      // Light shaker rhythm on off-beats
      if (groove.shaker && beatInBar % 2 === 1) {
        this.playBrushShaker();
      }

      this.stepIndex += 1;
    };

    tick();
    this.schedulerId = setInterval(tick, stepMs);
  }

  applyTrack(track, { enabled, paused }) {
    this.enabled = Boolean(enabled && !paused);

    if (!this.enabled) {
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      }
      this.stopAllChannels();
      this.currentTrackId = null;
      return;
    }

    const nextId = track?.id ?? 'AUD-001';
    const nextPreset = track?.proceduralPreset ?? 'cheerful_studio';

    if (track?.src && track?.approved) {
      this.stopMusicLoop();
      if (!this.htmlAudio || this.currentSrc !== track.src) {
        if (this.htmlAudio) {
          this.htmlAudio.pause();
        }
        this.htmlAudio = new Audio(track.src);
        this.htmlAudio.loop = true;
        this.currentSrc = track.src;
      }
      this.htmlAudio.volume = track.effectiveVolume ?? 0.16;
      this.htmlAudio.play().catch(() => {});
      this.currentTrackId = nextId;
      return;
    }

    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      this.currentTrackId = nextId;
      this.currentPreset = nextPreset;
      return;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (
      this.currentTrackId !== nextId ||
      this.currentPreset !== nextPreset ||
      this.schedulerId === null
    ) {
      this.startMusicLoop(nextPreset);
    }

    this.currentTrackId = nextId;
    this.masterGain.gain.setTargetAtTime(track?.effectiveVolume ?? 0.16, ctx.currentTime, 0.25);
  }

  dispose() {
    this.stopAllChannels();
    this.htmlAudio = null;
    this.currentSrc = null;
    this.currentTrackId = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.warmFilter = null;
      this.delayNode = null;
      this.noiseBuffer = null;
    }
  }
}
