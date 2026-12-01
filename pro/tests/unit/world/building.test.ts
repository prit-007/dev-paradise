import { describe, it, expect } from 'vitest';
import {
  BUILDING,
  WALL_SEGMENTS,
  WALL_GAPS,
  GLASS_PARTITIONS,
  WINDOW_CUTOUTS,
} from '@/world/data/building';
import { zones, ZONE_IDS } from '@/world/data/zones';
import { stations, STATION_IDS } from '@/world/data/stations';
import { decorForZone, DECOR_ITEMS } from '@/world/data/decor';
import { CAMPFIRE_DECK } from '@/world/data/campus';

const zoneById = new Map(zones.map((zone) => [zone.id, zone]));

const overlaps = (a, b) =>
  a.minX < b.maxX && b.minX < a.maxX && a.minZ < b.maxZ && b.minZ < a.maxZ;

describe('phase 2 revision building', () => {
  it('is a single storey 24 by 16 cutaway studio', () => {
    expect(BUILDING.width).toBe(24);
    expect(BUILDING.depth).toBe(16);
    expect(BUILDING.storeys).toBe(1);
  });

  it('keeps the back walls at 3.0 m and the front walls at 1.2 m', () => {
    const back = WALL_SEGMENTS.filter((segment) => segment.side === 'back');
    const front = WALL_SEGMENTS.filter((segment) => segment.side === 'front');

    expect(back.length).toBeGreaterThan(0);
    expect(front.length).toBeGreaterThan(0);

    for (const segment of back) {
      expect(segment.height).toBe(3);
    }

    for (const segment of front) {
      expect(segment.height).toBe(1.2);
    }
  });

  it('cuts window openings in the back walls only', () => {
    const backIds = WALL_SEGMENTS.filter((segment) => segment.side === 'back').map(
      (segment) => segment.id
    );
    const frontIds = WALL_SEGMENTS.filter((segment) => segment.side === 'front').map(
      (segment) => segment.id
    );

    expect(WINDOW_CUTOUTS.length).toBeGreaterThan(0);

    for (const cutout of WINDOW_CUTOUTS) {
      expect(backIds).toContain(cutout.wall);
      expect(frontIds).not.toContain(cutout.wall);
    }
  });

  it('has exactly one gap in the perimeter, on the front wall beside the pantry', () => {
    expect(WALL_GAPS).toHaveLength(1);

    const gap = WALL_GAPS[0];
    expect(gap.side).toBe('front');
    expect(gap.zone).toBe('entrance');

    const pantry = zoneById.get('pantry');
    const entrance = zoneById.get('entrance');
    expect(pantry).toBeTruthy();
    expect(entrance).toBeTruthy();
    expect(gap.from).toBeGreaterThan(pantry.bounds.maxX);
    expect(gap.to).toBeLessThanOrEqual(entrance.bounds.maxX);
  });

  it('uses glass partitions only in the leadership bay and the server bay', () => {
    const glazed = GLASS_PARTITIONS.map((partition) => partition.zone).sort();

    expect(glazed).toEqual(['leadership_bay', 'server_bay']);
  });

  it('defines eleven zones and no two of them overlap except circulation', () => {
    expect(ZONE_IDS).toHaveLength(11);
    expect(ZONE_IDS).toContain('server_bay');
    expect(zones).toHaveLength(11);

    for (let i = 0; i < zones.length; i += 1) {
      for (let j = i + 1; j < zones.length; j += 1) {
        const a = zones[i];
        const b = zones[j];
        if (a.id === 'circulation' || b.id === 'circulation') {
          continue;
        }
        expect(overlaps(a.bounds, b.bounds), `${a.id} overlaps ${b.id}`).toBe(false);
      }
    }
  });

  it('keeps every zone inside the building footprint except the campfire deck', () => {
    for (const zone of zones) {
      if (zone.id === 'campfire_lounge') {
        continue;
      }

      expect(zone.bounds.minX).toBeGreaterThanOrEqual(-BUILDING.width / 2);
      expect(zone.bounds.maxX).toBeLessThanOrEqual(BUILDING.width / 2);
      expect(zone.bounds.minZ).toBeGreaterThanOrEqual(-BUILDING.depth / 2);
      expect(zone.bounds.maxZ).toBeLessThanOrEqual(BUILDING.depth / 2);
    }
  });

  it('puts the campfire deck outside the footprint with the fire pit on it', () => {
    const deck = zoneById.get('campfire_lounge');
    const pit = DECOR_ITEMS.find((item) => item.type === 'fire_pit');

    expect(deck.bounds.maxZ).toBeLessThanOrEqual(-BUILDING.depth / 2);
    expect(CAMPFIRE_DECK.bounds.maxZ).toBeLessThanOrEqual(-BUILDING.depth / 2);
    expect(pit).toBeTruthy();
    expect(pit.position.z).toBeLessThanOrEqual(-BUILDING.depth / 2);
    expect(pit.position.x).toBeGreaterThanOrEqual(deck.bounds.minX);
    expect(pit.position.x).toBeLessThanOrEqual(deck.bounds.maxX);
  });

  it('gives every zone a floor finish and four to eight decor items', () => {
    for (const zone of zones) {
      expect(zone.floorFinish, `${zone.id} has no floor finish`).toBeTruthy();

      const items = decorForZone(zone.id);
      expect(items.length, `${zone.id} has ${items.length} decor items`).toBeGreaterThanOrEqual(4);
      expect(items.length, `${zone.id} has ${items.length} decor items`).toBeLessThanOrEqual(8);
    }
  });

  it('gives every station a desk, a chair, a monitor, a facing arrow, and a contact shadow', () => {
    expect(STATION_IDS).toHaveLength(8);
    expect(stations).toHaveLength(8);

    for (const station of stations) {
      expect(station.furniture.desk, `${station.id} has no desk`).toBeTruthy();
      expect(station.furniture.chair, `${station.id} has no chair`).toBeTruthy();
      expect(station.furniture.monitor, `${station.id} has no monitor`).toBeTruthy();
      expect(station.furniture.facingArrow, `${station.id} has no facing arrow`).toBeTruthy();
      expect(station.furniture.contactShadow, `${station.id} has no contact shadow`).toBeTruthy();
    }
  });

  it('points every station's facing arrow at its zone anchor', () => {
    for (const station of stations) {
      const zone = zoneById.get(station.zone);
      expect(zone, `${station.id} points at unknown zone ${station.zone}`).toBeTruthy();

      const toAnchor = {
        x: zone.anchor.x - station.position.x,
        z: zone.anchor.z - station.position.z,
      };
      const length = Math.hypot(toAnchor.x, toAnchor.z);
      const dot =
        (station.facing.x * toAnchor.x + station.facing.z * toAnchor.z) / (length || 1);

      expect(dot, `${station.id} does not face its zone anchor`).toBeGreaterThan(0.2);
    }
  });
});
