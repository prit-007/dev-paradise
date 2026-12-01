import { describe, it, expect } from 'vitest';
import {
  CAMPFIRE_DECK,
  CAMPUS,
  ENTRANCE_PATH,
  LAWN,
  LAMP_POSTS,
  LANDSCAPING,
  POND,
  BRIDGE,
  ABOVE_ROOF_ALLOWLIST,
  campusHeight,
  BUILDING_PAD,
  CAMPFIRE,
  DECK_RAILING,
  POND_PAD,
  PATH_PAD,
} from '@/world/data/campus';
import { BUILDING } from '@/world/data/building';

const insideLot = (x: number, z: number) =>
  Math.abs(x) <= CAMPUS.width / 2 && Math.abs(z) <= CAMPUS.depth / 2;

describe('phase 2 revision R2 campus and ground', () => {
  it('is a 60 by 44 lot inside one continuous lawn', () => {
    expect(CAMPUS.width).toBe(60);
    expect(CAMPUS.depth).toBe(44);
    expect(LAWN.width).toBeGreaterThan(CAMPUS.width);
    expect(LAWN.depth).toBeGreaterThan(CAMPUS.depth);
  });

  it('keeps the campfire deck at 16 by 8 outside the building', () => {
    expect(CAMPFIRE_DECK.bounds.maxX - CAMPFIRE_DECK.bounds.minX).toBe(16);
    expect(CAMPFIRE_DECK.bounds.maxZ - CAMPFIRE_DECK.bounds.minZ).toBe(8);
    expect(CAMPFIRE_DECK.bounds.maxZ).toBeLessThanOrEqual(-BUILDING.depth / 2);
  });

  it('shares one floor line between the studio and the deck', () => {
    expect(CAMPFIRE_DECK.floorLevel).toBe(0);
    expect(CAMPFIRE_DECK.floorLevel).toBe(CAMPFIRE_DECK.deckHeight - CAMPFIRE_DECK.deckHeight);
  });

  it('stands the deck on supports that reach the ground', () => {
    expect(CAMPFIRE_DECK.supports.length).toBeGreaterThanOrEqual(6);

    for (const support of CAMPFIRE_DECK.supports) {
      expect(support.bottom).toBeCloseTo(campusHeight(support.position.x, support.position.z), 3);
      expect(support.top).toBeCloseTo(CAMPFIRE_DECK.floorLevel, 3);
      expect(support.bottom).toBeLessThan(support.top);
    }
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

  it('keeps every campus object inside the lot', () => {
    for (const item of LANDSCAPING) {
      expect(insideLot(item.position.x, item.position.z), `${item.id} is outside the lot`).toBe(true);
    }

    for (const lamp of LAMP_POSTS) {
      expect(insideLot(lamp.position.x, lamp.position.z), `${lamp.id} is outside the lot`).toBe(true);
    }

    expect(insideLot(POND.center.x, POND.center.z)).toBe(true);
    expect(insideLot(ENTRANCE_PATH.to.x, ENTRANCE_PATH.to.z)).toBe(true);
  });

  it('never places a campus object below the terrain', () => {
    for (const item of LANDSCAPING) {
      const ground = campusHeight(item.position.x, item.position.z);
      expect(item.baseY ?? ground).toBeGreaterThanOrEqual(ground - 0.001);
    }

    for (const lamp of LAMP_POSTS) {
      const ground = campusHeight(lamp.position.x, lamp.position.z);
      expect(lamp.baseY ?? ground).toBeGreaterThanOrEqual(ground - 0.001);
    }
  });

  it('keeps the ground flat under the building pad', () => {
    expect(campusHeight(0, 0)).toBeCloseTo(BUILDING_PAD.height, 3);
    expect(campusHeight(-11, 7)).toBeCloseTo(BUILDING_PAD.height, 3);
    expect(campusHeight(11.5, -7.5)).toBeCloseTo(BUILDING_PAD.height, 3);
  });

  it('shapes the ground with a height map instead of a flat plane', () => {
    const samples = [campusHeight(-24, -18), campusHeight(0, 0), campusHeight(24, 16)];

    expect(new Set(samples.map((value) => value.toFixed(3))).size).toBeGreaterThan(1);
  });

  it('allows only lamp posts and string lights above the roof plane', () => {
    expect(ABOVE_ROOF_ALLOWLIST.length).toBeGreaterThan(0);

    for (const entry of ABOVE_ROOF_ALLOWLIST) {
      expect(entry.kind).toMatch(/^(lamp_post|string_light)$/);
    }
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
});
