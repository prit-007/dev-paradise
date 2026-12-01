import { describe, it, expect } from 'vitest';
import {
  BUILDING,
  CORRIDOR,
  DECK_PASSAGE,
  GLASS_PARTITIONS,
  PARTITIONS,
  SLIDING_DOORS,
  WALL_GAPS,
  WALL_SEGMENTS,
  WINDOW_CUTOUTS,
} from '@/world/data/building';
import { zones, ZONE_IDS } from '@/world/data/zones';
import { stations, STATION_IDS } from '@/world/data/stations';
import { decorForZone } from '@/world/data/decor';
import { CAMPFIRE_DECK } from '@/world/data/campus';

const zoneById = new Map(zones.map((zone) => [zone.id, zone]));

const overlaps = (a, b) =>
  a.minX < b.maxX && b.minX < a.maxX && a.minZ < b.maxZ && b.minZ < a.maxZ;

const touches = (a, b, tolerance = 0.001) =>
  a.minX <= b.maxX + tolerance &&
  b.minX <= a.maxX + tolerance &&
  a.minZ <= b.maxZ + tolerance &&
  b.minZ <= a.maxZ + tolerance;

describe('phase 2 revision R2 building', () => {
  it('is a single storey 24 by 16 cutaway studio', () => {
    expect(BUILDING.width).toBe(24);
    expect(BUILDING.depth).toBe(16);
    expect(BUILDING.storeys).toBe(1);
  });

  it('runs one central corridor east to west across the building', () => {
    expect(CORRIDOR.bounds.minZ).toBeLessThan(0);
    expect(CORRIDOR.bounds.maxZ).toBeGreaterThan(0);
    expect(CORRIDOR.bounds.maxX - CORRIDOR.bounds.minX).toBeGreaterThanOrEqual(
      BUILDING.width - 1
    );
    expect(CORRIDOR.bounds.maxZ - CORRIDOR.bounds.minZ).toBeGreaterThanOrEqual(1.6);
  });

  it('connects every zone to the central corridor', () => {
    for (const zone of zones) {
      if (zone.id === 'circulation') {
        continue;
      }

      const reachesCorridor = touches(zone.bounds, CORRIDOR.bounds);
      const reachesPassage = touches(zone.bounds, DECK_PASSAGE.bounds);

      expect(
        reachesCorridor || reachesPassage,
        `${zone.id} does not connect to the corridor`
      ).toBe(true);
    }
  });

  it('carries the corridor to the deck through one passage', () => {
    expect(touches(CORRIDOR.bounds, DECK_PASSAGE.bounds)).toBe(true);
    expect(DECK_PASSAGE.bounds.maxX).toBeLessThanOrEqual(BUILDING.width / 2);
  });

  it('cuts the front walls at one shared height with one door gap', () => {
    const front = WALL_SEGMENTS.filter((segment) => segment.side === 'front');

    expect(front.length).toBeGreaterThan(0);

    for (const segment of front) {
      expect(segment.height).toBe(BUILDING.frontWallHeight);
    }

    expect(BUILDING.frontWallHeight).toBe(1.2);
    expect(WALL_GAPS).toHaveLength(1);
    expect(WALL_GAPS[0].side).toBe('front');
    expect(WALL_GAPS[0].zone).toBe('entrance');
  });

  it('keeps the back walls at 3.0 m and cuts windows only in them', () => {
    const back = WALL_SEGMENTS.filter((segment) => segment.side === 'back');
    const frontIds = WALL_SEGMENTS.filter((segment) => segment.side === 'front').map(
      (segment) => segment.id
    );

    expect(back.length).toBeGreaterThan(0);

    for (const segment of back) {
      expect(segment.height).toBe(BUILDING.backWallHeight);
    }

    expect(BUILDING.backWallHeight).toBe(3);

    for (const cutout of WINDOW_CUTOUTS) {
      expect(frontIds).not.toContain(cutout.wall);
    }
  });

  it('runs every interior partition from the corridor edge to the perimeter', () => {
    expect(PARTITIONS.length).toBeGreaterThan(0);

    for (const partition of PARTITIONS) {
      const corridorEdge = Math.min(
        Math.abs(partition.from - CORRIDOR.bounds.minZ),
        Math.abs(partition.from - CORRIDOR.bounds.maxZ),
        Math.abs(partition.to - CORRIDOR.bounds.minZ),
        Math.abs(partition.to - CORRIDOR.bounds.maxZ)
      );
      const perimeterEdge = Math.min(
        Math.abs(partition.from - (-BUILDING.depth / 2 + 0.2)),
        Math.abs(partition.from - (BUILDING.depth / 2 - 0.2)),
        Math.abs(partition.to - (-BUILDING.depth / 2 + 0.2)),
        Math.abs(partition.to - (BUILDING.depth / 2 - 0.2))
      );

      expect(corridorEdge, `${partition.id} does not meet the corridor edge`).toBeLessThan(0.01);
      expect(perimeterEdge, `${partition.id} does not meet the perimeter`).toBeLessThan(0.01);
    }
  });

  it('uses glass partitions only in the leadership bay and the server bay', () => {
    expect(GLASS_PARTITIONS.map((partition) => partition.zone).sort()).toEqual([
      'leadership_bay',
      'server_bay',
    ]);
  });

  it('gives the server bay to Bhargav behind glass', () => {
    const server = zoneById.get('server_bay');
    const station = stations.find((item) => item.zone === 'server_bay');

    expect(server).toBeTruthy();
    expect(server.glassPartition).toBe(true);
    expect(station).toBeTruthy();
    expect(station.occupant).toBe('bhargav-bhagiya');
    expect(GLASS_PARTITIONS.some((partition) => partition.zone === 'server_bay')).toBe(true);
  });

  it('connects the deck to the studio with exactly one sliding door', () => {
    expect(SLIDING_DOORS).toHaveLength(1);

    const door = SLIDING_DOORS[0];
    expect(door.wall).toBe('north');
    expect(door.from).toBeGreaterThanOrEqual(DECK_PASSAGE.bounds.minX);
    expect(door.to).toBeLessThanOrEqual(DECK_PASSAGE.bounds.maxX);
    expect(CAMPFIRE_DECK.bounds.maxZ).toBeLessThanOrEqual(-BUILDING.depth / 2);
  });

  it('defines eleven zones and no two of them overlap', () => {
    expect(ZONE_IDS).toHaveLength(11);
    expect(ZONE_IDS).toContain('server_bay');
    expect(zones).toHaveLength(11);

    for (let i = 0; i < zones.length; i += 1) {
      for (let j = i + 1; j < zones.length; j += 1) {
        expect(overlaps(zones[i].bounds, zones[j].bounds)).toBe(false);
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

  it('gives every zone a floor material and four to twelve decor items', () => {
    for (const zone of zones) {
      expect(zone.floorMaterial, `${zone.id} has no floor material`).toBeTruthy();

      const items = decorForZone(zone.id);
      expect(items.length, `${zone.id} has ${items.length} decor items`).toBeGreaterThanOrEqual(4);
      expect(items.length, `${zone.id} has ${items.length} decor items`).toBeLessThanOrEqual(12);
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

  it('points the facing arrow of every station at its zone anchor', () => {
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
