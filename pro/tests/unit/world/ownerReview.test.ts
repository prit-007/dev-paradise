import { describe, expect, it } from 'vitest';
import { DECOR_ITEMS } from '@/world/data/decor';
import {
  BUILDING_PAD,
  CAMPFIRE,
  CAMPFIRE_DECK,
  CAMPUS,
  LAWN,
  LANDSCAPING,
  campusHeight,
} from '@/world/data/campus';
import { BUILDING, ENTRANCE_CANOPY } from '@/world/data/building';
import { ACCENT_COLORS, FLOOR_FINISHES } from '@/world/data/palette';
import { cameraPath } from '@/world/scene/cameraPath';
import { LABEL_ANCHORS } from '@/world/data/labels';
import { stations } from '@/world/data/stations';
import { zoneById } from '@/world/data/zones';
import { ENTRANCE_PATH } from '@/world/data/campus';
import { decorById } from '@/world/data/decor';

const STUDIO_LEVEL = 0;

const insideStudio = (x: number, z: number) =>
  Math.abs(x) <= BUILDING.width / 2 && Math.abs(z) <= BUILDING.depth / 2;

const groundHeight = (x: number, z: number) =>
  insideStudio(x, z) ? STUDIO_LEVEL : campusHeight(x, z);

const luminance = (hex: string) => {
  const value = parseInt(hex.replace('#', ''), 16);
  const red = ((value >> 16) & 255) / 255;
  const green = ((value >> 8) & 255) / 255;
  const blue = (value & 255) / 255;

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const SIGHTLINE_CLEARANCE = 0.5;
const SIGHTLINE_MIN_T = 0.05;
const SIGHTLINE_MAX_T = 1.6;
const BLOCKING_HEIGHT = 1.6;

type Prop = {
  id: string;
  zone: string;
  x: number;
  z: number;
  radius: number;
  height: number;
};

const props = (): Prop[] => [
  ...DECOR_ITEMS.filter((item) => item.size[1] >= BLOCKING_HEIGHT).map((item) => ({
    id: item.id,
    zone: item.zone,
    x: item.position.x,
    z: item.position.z,
    radius: Math.max(item.size[0], item.size[2]) / 2,
    height: item.size[1],
  })),
  ...LANDSCAPING.filter((entry) => entry.type === 'tree').map((entry) => ({
    id: entry.id,
    zone: 'campus',
    x: entry.position.x,
    z: entry.position.z,
    radius: 1.1 * entry.scale,
    height: 4.5 * entry.scale,
  })),
];

describe('owner review of the world route', () => {
  it('rests every object on the ground plane and sinks nothing', () => {
    for (const item of DECOR_ITEMS) {
      const ground = groundHeight(item.position.x, item.position.z);

      expect(item.position.y, `${item.id} sinks below the ground`).toBeGreaterThanOrEqual(
        ground - 0.02
      );
    }

    for (const entry of LANDSCAPING) {
      expect(entry.position.y).toBeCloseTo(campusHeight(entry.position.x, entry.position.z), 2);
    }
  });

  it('keeps one lawn plane as the only ground', () => {
    expect(LAWN.width).toBeGreaterThanOrEqual(CAMPUS.width * 4);
    expect(LAWN.depth).toBeGreaterThanOrEqual(CAMPUS.depth * 4);

    for (const item of DECOR_ITEMS) {
      if (item.type === 'rug' || item.type === 'mat') {
        continue;
      }

      const laysFlat = item.size[1] <= 0.05;
      const footprint = item.size[0] * item.size[2];

      expect(
        laysFlat && footprint >= 3,
        `${item.id} lays a second ground plane`
      ).toBe(false);
    }
  });

  it('never renders a flat-black surface', () => {
    for (const item of DECOR_ITEMS) {
      const lit = luminance(item.color);
      const emissive = item.emissive ? luminance(item.emissive) : 0;

      expect(Math.max(lit, emissive * 0.6), `${item.id} is flat black`).toBeGreaterThan(0.03);
    }
  });

  it('uses only the two accent colours', () => {
    expect(Object.keys(ACCENT_COLORS).sort()).toEqual(['amber', 'teal']);

    const accents = new Set(Object.values(ACCENT_COLORS).map((color) => color.toLowerCase()));

    for (const item of DECOR_ITEMS) {
      if (!item.emissive) {
        continue;
      }

      expect(accents.has(item.emissive.toLowerCase()), `${item.id} adds a third accent`).toBe(true);
    }
  });

  it('keeps the studio floor and the campfire deck on one level', () => {
    expect(CAMPFIRE_DECK.floorLevel).toBe(STUDIO_LEVEL);
    expect(BUILDING_PAD.height).toBeLessThanOrEqual(STUDIO_LEVEL);
    expect(FLOOR_FINISHES.oak).toContain('campfire_lounge');
    expect(FLOOR_FINISHES.oak).toContain('circulation');
  });

  it('keeps the fire pit and the flame inside the deck bounds', () => {
    const { bounds } = CAMPFIRE_DECK;

    expect(CAMPFIRE.position.x).toBeGreaterThan(bounds.minX);
    expect(CAMPFIRE.position.x).toBeLessThan(bounds.maxX);
    expect(CAMPFIRE.position.z).toBeGreaterThan(bounds.minZ);
    expect(CAMPFIRE.position.z).toBeLessThan(bounds.maxZ);
    expect(CAMPFIRE.pitRadius).toBeLessThan((bounds.maxX - bounds.minX) / 4);
    expect(CAMPFIRE.flameHeight).toBeLessThan(CAMPFIRE.pitHeight * 4);
  });

  it('keeps every tall prop out of the camera sightline', () => {
    const blockers: string[] = [];

    for (const waypoint of cameraPath) {
      const [cameraX, , cameraZ] = waypoint.position;
      const [targetX, , targetZ] = waypoint.target;
      const spanX = targetX - cameraX;
      const spanZ = targetZ - cameraZ;
      const span = Math.hypot(spanX, spanZ);

      if (span < 0.001) {
        continue;
      }

      const dirX = spanX / span;
      const dirZ = spanZ / span;

      for (const prop of props()) {
        const offsetX = prop.x - cameraX;
        const offsetZ = prop.z - cameraZ;
        const along = offsetX * dirX + offsetZ * dirZ;
        const t = along / span;

        if (t < SIGHTLINE_MIN_T || t > SIGHTLINE_MAX_T) {
          continue;
        }

        const perpendicular = Math.abs(offsetX * dirZ - offsetZ * dirX);

        if (perpendicular > prop.radius + SIGHTLINE_CLEARANCE) {
          continue;
        }

        if (t <= 1 || prop.zone !== waypoint.zoneId) {
          blockers.push(`${prop.id} blocks ${waypoint.id}`);
        }
      }
    }

    expect(blockers).toEqual([]);
  });

  it('anchors every occupied zone label within 1 m of its station and inside its zone', () => {
    const stationByZone = new Map(
      stations.filter((s) => s.occupant).map((s) => [s.zone, s])
    );

    for (const label of LABEL_ANCHORS) {
      const zone = zoneById.get(label.zone);
      expect(zone).toBeTruthy();
      expect(label.anchor.x).toBeGreaterThanOrEqual(zone.bounds.minX);
      expect(label.anchor.x).toBeLessThanOrEqual(zone.bounds.maxX);
      expect(label.anchor.z).toBeGreaterThanOrEqual(zone.bounds.minZ);
      expect(label.anchor.z).toBeLessThanOrEqual(zone.bounds.maxZ);

      const station = stationByZone.get(label.zone);
      if (station) {
        const target = station.standPosition ?? station.position;
        const dist = Math.hypot(label.anchor.x - target.x, label.anchor.z - target.z);
        expect(dist, `${label.zone} label too far from station`).toBeLessThanOrEqual(1);
      }
    }
  });

  it('keeps entrance canopy posts outside the entrance path and reception sign flush with counter', () => {
    const pathMinX = ENTRANCE_PATH.to.x - ENTRANCE_PATH.width / 2;
    const pathMaxX = ENTRANCE_PATH.to.x + ENTRANCE_PATH.width / 2;
    const postLeft = ENTRANCE_CANOPY.from + ENTRANCE_CANOPY.postOffset;
    const postRight = ENTRANCE_CANOPY.to - ENTRANCE_CANOPY.postOffset;

    expect(postLeft).toBeLessThan(pathMinX);
    expect(postRight).toBeGreaterThan(pathMaxX);

    const counter = decorById.get('entrance_counter');
    const sign = decorById.get('entrance_sign');
    const counterBackZ = counter.position.z - counter.size[2] / 2;
    expect(Math.abs(sign.position.z - counterBackZ)).toBeLessThanOrEqual(0.1);
  });
});
