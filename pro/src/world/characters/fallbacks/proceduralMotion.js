export const PROCEDURAL_MOTIONS = {
  typing: {
    frequency: 1.6,
    headAmplitude: 0.045,
    headFrequency: 1.6,
    armAmplitude: 0.09,
    armFrequency: 3.4,
  },
  sketching: {
    frequency: 1.1,
    headAmplitude: 0.06,
    headFrequency: 1.1,
    armAmplitude: 0.13,
    armFrequency: 2.1,
  },
  reading: {
    frequency: 0.8,
    headAmplitude: 0.03,
    headFrequency: 0.8,
    armAmplitude: 0.04,
    armFrequency: 0.9,
  },
};

const hash = (seed) => {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

export function createProceduralMotion(kind, { seed = 0 } = {}) {
  const base = PROCEDURAL_MOTIONS[kind] ?? PROCEDURAL_MOTIONS.typing;

  return {
    kind,
    seed,
    phase: hash(seed) * Math.PI * 2,
    amplitudeScale: 0.7 + hash(seed + 17) * 0.6,
    frequency: base.headFrequency,
    headAmplitude: base.headAmplitude,
    headFrequency: base.headFrequency,
    armAmplitude: base.armAmplitude,
    armFrequency: base.armFrequency,
  };
}

export function proceduralTargets(motion, time) {
  const scale = motion.amplitudeScale ?? 1;

  return {
    head: [
      Math.sin(time * motion.headFrequency + motion.phase) * motion.headAmplitude * scale,
      Math.cos(time * motion.headFrequency * 0.7 + motion.phase) * motion.headAmplitude * 0.5 * scale,
    ],
    arm: [
      Math.sin(time * motion.armFrequency + motion.phase) * motion.armAmplitude * scale,
      Math.cos(time * motion.armFrequency * 0.8 + motion.phase) * motion.armAmplitude * 0.6 * scale,
    ],
  };
}
