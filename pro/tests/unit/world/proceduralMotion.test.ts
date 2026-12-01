import { describe, it, expect } from 'vitest';
import {
  createProceduralMotion,
  PROCEDURAL_MOTIONS,
  proceduralTargets,
} from '@/world/characters/fallbacks/proceduralMotion';

describe('procedural motion fallbacks', () => {
  it('covers typing, sketching, and reading', () => {
    expect(Object.keys(PROCEDURAL_MOTIONS).sort()).toEqual(['reading', 'sketching', 'typing']);
  });

  it('keeps the amplitude small enough to read as a subtle motion', () => {
    for (const motion of Object.values(PROCEDURAL_MOTIONS)) {
      expect(motion.headAmplitude).toBeGreaterThan(0);
      expect(motion.headAmplitude).toBeLessThan(0.12);
      expect(motion.armAmplitude).toBeGreaterThan(0);
      expect(motion.armAmplitude).toBeLessThan(0.16);
      expect(motion.frequency).toBeGreaterThan(0);
    }
  });

  it('randomises the phase and amplitude per character', () => {
    const first = createProceduralMotion('typing', { seed: 1 });
    const second = createProceduralMotion('typing', { seed: 2 });

    expect(first.phase).not.toBe(second.phase);
    expect(first.amplitudeScale).not.toBe(second.amplitudeScale);
  });

  it('returns the same motion for the same seed', () => {
    const first = createProceduralMotion('sketching', { seed: 7 });
    const second = createProceduralMotion('sketching', { seed: 7 });

    expect(first.phase).toBe(second.phase);
    expect(first.amplitudeScale).toBe(second.amplitudeScale);
  });

  it('drives the head and the arm with a bounded offset', () => {
    const motion = createProceduralMotion('typing', { seed: 3 });
    const targets = proceduralTargets(motion, 1.5);

    expect(targets.head).toHaveLength(2);
    expect(targets.arm).toHaveLength(2);
    expect(Math.abs(targets.head[0])).toBeLessThanOrEqual(motion.headAmplitude + 0.0001);
    expect(Math.abs(targets.arm[0])).toBeLessThanOrEqual(motion.armAmplitude + 0.0001);
  });
});
