const MUSIC_PRESETS = {
  office_pad: {
    scale: [392.0, 440.0, 523.25, 659.25, 783.99],
    intervalMs: 1450,
    decay: 2.6,
    waveform: 'triangle',
    shimmer: true,
    crackle: false,
  },
  morning_breeze: {
    scale: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],
    intervalMs: 920,
    decay: 2.4,
    waveform: 'sine',
    shimmer: true,
    crackle: false,
  },
  focus_lofi: {
    scale: [349.23, 440.0, 523.25, 659.25, 587.33, 440.0],
    intervalMs: 1120,
    decay: 2.2,
    waveform: 'triangle',
    shimmer: false,
    crackle: false,
  },
  creative_piano: {
    scale: [392.0, 493.88, 587.33, 739.99, 659.25, 493.88],
    intervalMs: 1320,
    decay: 3.1,
    waveform: 'sine',
    shimmer: true,
    crackle: false,
  },
  research_calm: {
    scale: [277.18, 369.99, 440.0, 554.37, 659.25],
    intervalMs: 1480,
    decay: 3.2,
    waveform: 'sine',
    shimmer: true,
    crackle: false,
  },
  pantry_warm: {
    scale: [329.63, 440.0, 493.88, 659.25, 783.99],
    intervalMs: 1020,
    decay: 2.3,
    waveform: 'triangle',
    shimmer: true,
    crackle: false,
  },
  campfire_warm: {
    scale: [293.66, 369.99, 440.0, 587.33, 659.25, 739.99],
    intervalMs: 1180,
    decay: 2.8,
    waveform: 'triangle',
    shimmer: true,
    crackle: true,
  },
  night_quiet: {
    scale: [261.63, 329.63, 392.0, 493.88, 523.25],
    intervalMs: 1680,
    decay: 3.4,
    waveform: 'sine',
    shimmer: true,
    crackle: true,
  },
};

export class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.warmFilter = null;
    this.delayNode = null;
    this.schedulerId = null;
    this.noteIndex = 0;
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

    this.warmFilter = this.ctx.createBiquadFilter();
    this.warmFilter.type = 'lowpass';
    this.warmFilter.frequency.value = 1850;
    this.warmFilter.Q.value = 0.7;

    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.36;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.32;
    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.38;

    this.warmFilter.connect(this.masterGain);
    this.warmFilter.connect(this.delayNode);
    this.delayNode.connect(feedback);
    feedback.connect(this.delayNode);
    this.delayNode.connect(wetGain);
    wetGain.connect(this.masterGain);

    this.masterGain.connect(this.ctx.destination);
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

  pluckChime(freq, preset) {
    if (!this.ctx || !this.warmFilter || !this.enabled) {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = preset.waveform;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.16, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + preset.decay);

    osc.connect(env);
    env.connect(this.warmFilter);
    osc.start(now);
    osc.stop(now + preset.decay + 0.05);

    if (preset.shimmer) {
      const overtone = this.ctx.createOscillator();
      const overEnv = this.ctx.createGain();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, now);
      overEnv.gain.setValueAtTime(0.0001, now);
      overEnv.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
      overEnv.gain.exponentialRampToValueAtTime(0.0001, now + preset.decay * 0.65);
      overtone.connect(overEnv);
      overEnv.connect(this.warmFilter);
      overtone.start(now);
      overtone.stop(now + preset.decay * 0.7);
    }

    if (preset.crackle && Math.random() < 0.45) {
      const wisp = this.ctx.createOscillator();
      const wispEnv = this.ctx.createGain();
      wisp.type = 'triangle';
      wisp.frequency.setValueAtTime(110 + Math.random() * 55, now + 0.12);
      wispEnv.gain.setValueAtTime(0.0001, now + 0.12);
      wispEnv.gain.exponentialRampToValueAtTime(0.025, now + 0.16);
      wispEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      wisp.connect(wispEnv);
      wispEnv.connect(this.warmFilter);
      wisp.start(now + 0.12);
      wisp.stop(now + 0.5);
    }
  }

  startMusicLoop(presetName = 'office_pad') {
    const ctx = this.ensureContext();
    if (!ctx || !this.warmFilter) {
      return;
    }
    this.stopMusicLoop();

    const preset = MUSIC_PRESETS[presetName] ?? MUSIC_PRESETS.office_pad;
    this.currentPreset = presetName;
    this.noteIndex = 0;

    const triggerStep = () => {
      const note = preset.scale[this.noteIndex % preset.scale.length];
      this.pluckChime(note, preset);
      if (this.noteIndex % 3 === 0) {
        const harmony = preset.scale[(this.noteIndex + 2) % preset.scale.length] * 0.5;
        this.pluckChime(harmony, preset);
      }
      this.noteIndex += 1;
    };

    triggerStep();
    this.schedulerId = setInterval(triggerStep, preset.intervalMs);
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
    const nextPreset = track?.proceduralPreset ?? 'office_pad';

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
      this.htmlAudio.volume = track.effectiveVolume ?? 0.15;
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
    }
  }
}
