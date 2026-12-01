import { describe, it, expect } from 'vitest';
import { zones } from '@/world/data/zones';
import { LIGHT_RIG, WARM_LIGHTS } from '@/world/data/lighting';

const hexToRgb = (hex: string) => {
  const value = hex.replace('#', '');
  return {
    r: parseInt(value.slice(0, 2), 16) / 255,
    g: parseInt(value.slice(2, 4), 16) / 255,
    b: parseInt(value.slice(4, 6), 16) / 255,
  };
};

const saturation = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
};

describe('phase 2 revision palette and lighting', () => {
  it('gives every zone exactly one accent colour', () => {
    for (const zone of zones) {
      expect(zone.accent, `${zone.id} has no accent`).toMatch(/^#[0-9a-f]{6}$/i);
      expect(zone.accents, `${zone.id} has more than one accent`).toHaveLength(1);
    }
  });

  it('keeps every accent low saturation', () => {
    for (const zone of zones) {
      expect(saturation(zone.accent), `${zone.id} accent is too saturated`).toBeLessThan(0.45);
    }
  });

  it('never fills a zone with a saturated colour', () => {
    for (const zone of zones) {
      expect(saturation(zone.fill), `${zone.id} fill is too saturated`).toBeLessThan(0.25);
    }
  });

  it('lights the room with one key light and one ambient fill', () => {
    expect(LIGHT_RIG.key).toBeTruthy();
    expect(LIGHT_RIG.ambient).toBeTruthy();
    expect(LIGHT_RIG.zoneLights).toEqual([]);

    const keys = Object.keys(LIGHT_RIG);
    expect(keys).toContain('key');
    expect(keys).toContain('ambient');
  });

  it('points the key light from the back-left', () => {
    expect(LIGHT_RIG.key.position[0]).toBeLessThan(0);
    expect(LIGHT_RIG.key.position[2]).toBeLessThan(0);
  });

  it('keeps the campfire as the only warm light', () => {
    const warm = WARM_LIGHTS.filter((light) => light.warm);

    expect(warm).toHaveLength(1);
    expect(warm[0].id).toBe('campfire');
  });
});
