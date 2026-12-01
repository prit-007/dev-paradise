import { describe, it, expect } from 'vitest';
import { zones } from '@/world/data/zones';
import { ACCENT_COLORS, FLOOR_FINISHES, FLOOR_MATERIALS } from '@/world/data/palette';
import { LIGHT_RIG, WARM_LIGHTS } from '@/world/data/lighting';

describe('phase 2 revision R2 palette', () => {
  it('uses exactly three floor materials', () => {
    expect(Object.keys(FLOOR_MATERIALS).sort()).toEqual(['carpet', 'concrete', 'oak']);
  });

  it('gives every zone a floor material from the three', () => {
    for (const zone of zones) {
      expect(FLOOR_MATERIALS[zone.floorMaterial], `${zone.id} has no floor material`).toBeTruthy();
    }
  });

  it('maps every zone to exactly one floor material family', () => {
    for (const [material, zoneIds] of Object.entries(FLOOR_FINISHES)) {
      expect(FLOOR_MATERIALS[material], `${material} is not a floor material`).toBeTruthy();
      expect(zoneIds.length, `${material} is unused`).toBeGreaterThan(0);
    }

    const assigned = Object.values(FLOOR_FINISHES).flat();
    expect(new Set(assigned).size).toBe(assigned.length);
    expect(assigned.sort()).toEqual(zones.map((zone) => zone.id).sort());
  });

  it('gives no zone a colour of its own', () => {
    for (const zone of zones) {
      expect(zone.accent, `${zone.id} still owns an accent colour`).toBeUndefined();
      expect(zone.accents ?? []).toHaveLength(0);
      expect(zone.fill, `${zone.id} still owns a fill colour`).toBeUndefined();
    }
  });

  it('uses exactly two accent colours', () => {
    expect(Object.keys(ACCENT_COLORS).sort()).toEqual(['amber', 'teal']);

    for (const color of Object.values(ACCENT_COLORS)) {
      expect(color).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('lights the room with one sun, one ambient fill, and warm pendants', () => {
    expect(LIGHT_RIG.sun).toBeTruthy();
    expect(LIGHT_RIG.sun.castShadow).toBe(true);
    expect(LIGHT_RIG.ambient).toBeTruthy();
    expect(LIGHT_RIG.hemisphere).toBeTruthy();
    expect(LIGHT_RIG.zoneLights ?? []).toHaveLength(0);
  });

  it('points the single sun from the upper left', () => {
    expect(LIGHT_RIG.sun.position[0]).toBeLessThan(0);
    expect(LIGHT_RIG.sun.position[1]).toBeGreaterThan(0);
    expect(LIGHT_RIG.sun.position[2]).toBeLessThan(0);
  });

  it('hangs one warm pendant over every work cluster', () => {
    expect(LIGHT_RIG.pendants.length).toBeGreaterThanOrEqual(7);

    for (const pendant of LIGHT_RIG.pendants) {
      expect(pendant.color).toBe(ACCENT_COLORS.amber);
      expect(pendant.position[1]).toBeGreaterThan(1.5);
    }
  });

  it('keeps the campfire as the only strong warm light', () => {
    const warm = WARM_LIGHTS.filter((light) => light.warm);

    expect(warm).toHaveLength(1);
    expect(warm[0].id).toBe('campfire');
  });
});
