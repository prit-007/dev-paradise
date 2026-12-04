const PRESET_FREQUENCIES = {
  office_pad: [220, 277.18],
  morning_breeze: [261.63, 329.63],
  focus_lofi: [196, 246.94],
  creative_piano: [246.94, 293.66],
  research_calm: [207.65, 261.63],
  pantry_warm: [233.08, 293.66],
  campfire_warm: [174.61, 220],
  night_quiet: [164.81, 196],
};

export class AmbientAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.oscillators = [];
    this.htmlAudio = null;
    this.currentSrc = null;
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
    this.masterGain.connect(this.ctx.destination);
    return this.ctx;
  }

  stopOscillators() {
    for (const osc of this.oscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    }
    this.oscillators = [];
  }

  startProcedural(preset = 'office_pad') {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      return;
    }
    this.stopOscillators();

    const freqs = PRESET_FREQUENCIES[preset] ?? PRESET_FREQUENCIES.office_pad;
    for (const freq of freqs) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      this.oscillators.push(osc);
    }
  }

  applyTrack(track, { enabled, paused }) {
    this.enabled = Boolean(enabled && !paused);

    if (!this.enabled) {
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      }
      if (this.htmlAudio) {
        this.htmlAudio.pause();
      }
      return;
    }

    if (track?.src && track?.approved) {
      this.stopOscillators();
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
      return;
    }

    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      return;
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (this.oscillators.length === 0) {
      this.startProcedural(track?.proceduralPreset);
    }
    this.masterGain.gain.setTargetAtTime(track?.effectiveVolume ?? 0.12, ctx.currentTime, 0.25);
  }

  dispose() {
    this.stopOscillators();
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
