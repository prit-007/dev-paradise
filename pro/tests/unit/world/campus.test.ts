import { describe, it, expect } from 'vitest';
import {
  CAMPUS,
  CAMPFIRE_DECK,
  ENTRANCE_PATH,
  POND,
  BRIDGE,
  LANDSCAPING,
  LAMP_POSTS,
  campusHeight,
} from '@/world/data/campus';
import { BUILDING } from '@/world/data/building';

describe('phase 2 revision campus', () => {
  it('is a 60 by 44 lot', () => {
    expect(CAMPUS.width).toBe(60);
    expect(CAMPUS.depth).toBe(44);
  });

  it('keeps the campfire deck at 16 by 8 outside the building', () => {
    expect(CAMPFIRE_DECK.bounds.maxX - CAMPFIRE_DECK.bounds.minX).toBe(16);
    expect(CAMPFIRE_DECK.bounds.maxZ - CAMPFIRE_DECK.bounds.minZ).toBe(8);
    expect(CAMPFIRE_DECK.bounds.maxZ).toBeLessThanOrEqual(-BUILDING.depth / 2);
  });

  it('runs the entrance path from the south lot edge to the entrance gap', () => {
    expect(ENTRANCE_PATH.from.z).toBeGreaterThan(BUILDING.depth / 2);
    expect(ENTRANCE_PATH.to.z).toBe(BUILDING.depth / 2);
    expect(ENTRANCE_PATH.width).toBeGreaterThanOrEqual(1.8);
  });

  it('puts the pond on the west with a bridge across it', () => {
    expect(POND.center.x).toBeLessThan(-BUILDING.width / 2);
    expect(BRIDGE.position.x).toBeCloseTo(POND.center.x, 1);
  });

  it('plants the landscaping in clusters that are not grid aligned', () => {
    expect(LANDSCAPING.length).toBeGreaterThan(10);

    const cells = new Set(
      LANDSCAPING.map((item) => `${Math.round(item.position.x / 10)}:${Math.round(item.position.z / 10)}`)
    );

    expect(cells.size).toBeGreaterThan(LANDSCAPING.length / 2);
  });

  it('lines the entrance path with lamp posts', () => {
    expect(LAMP_POSTS.length).toBeGreaterThanOrEqual(4);

    for (const lamp of LAMP_POSTS) {
      expect(Math.abs(lamp.position.x - ENTRANCE_PATH.to.x)).toBeLessThan(4);
      expect(lamp.position.z).toBeGreaterThan(BUILDING.depth / 2);
    }
  });

  it('shapes the ground with a height map instead of a flat plane', () => {
    const samples = [
      campusHeight(-20, -10),
      campusHeight(0, 0),
      campusHeight(20, 10),
      campusHeight(-8, 16),
    ];

    expect(new Set(samples.map((value) => value.toFixed(3))).size).toBeGreaterThan(1);
  });
});
