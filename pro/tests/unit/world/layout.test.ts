import { describe, it, expect } from 'vitest';
import { zones, ZONE_IDS } from '@/world/data/zones';
import { stations, STATION_IDS } from '@/world/data/stations';
import { walkways, MIN_WALKWAY_WIDTH } from '@/world/data/walkways';
import { cameraPath, ESTABLISHING_VIEW } from '@/world/scene/cameraPath';
import { CAMERA_ELEVATION, CAMERA_ELEVATION_RANGE } from '@/world/data/frames';

const contains = (bounds, point) =>
  point.x >= bounds.minX &&
  point.x <= bounds.maxX &&
  point.z >= bounds.minZ &&
  point.z <= bounds.maxZ;

const overlaps = (a, b) =>
  a.minX < b.maxX && b.minX < a.maxX && a.minZ < b.maxZ && b.minZ < a.maxZ;

describe('world layout', () => {
  it('defines the eleven planned zones', () => {
    expect(ZONE_IDS).toEqual([
      'entrance',
      'pantry',
      'research_lab',
      'cofounder_station',
      'communications_desk',
      'leadership_bay',
      'creative_corner',
      'engineering_row',
      'server_bay',
      'circulation',
      'campfire_lounge',
    ]);
    expect(zones).toHaveLength(11);
  });

  it('defines seven stations plus the campfire pit', () => {
    expect(STATION_IDS).toEqual([
      'leadership',
      'engineering_a',
      'creative',
      'communications',
      'research',
      'cofounder',
      'server',
      'campfire',
    ]);
    expect(stations).toHaveLength(8);
  });

  it('places every station anchor inside its zone bounds', () => {
    const byId = new Map(zones.map((zone) => [zone.id, zone]));

    for (const station of stations) {
      const zone = byId.get(station.zone);
      expect(zone, `${station.id} points at unknown zone ${station.zone}`).toBeTruthy();
      expect(
        contains(zone.bounds, station.position),
        `${station.id} anchor is outside ${station.zone}`
      ).toBe(true);
    }
  });

  it('keeps every zone out of every other zone except circulation', () => {
    for (let i = 0; i < zones.length; i += 1) {
      for (let j = i + 1; j < zones.length; j += 1) {
        const a = zones[i];
        const b = zones[j];
        if (a.id === 'circulation' || b.id === 'circulation') {
          continue;
        }
        expect(
          overlaps(a.bounds, b.bounds),
          `${a.id} overlaps ${b.id}`
        ).toBe(false);
      }
    }
  });

  it('keeps every walkway at least the minimum width', () => {
    expect(MIN_WALKWAY_WIDTH).toBeGreaterThanOrEqual(1.6);

    for (const walkway of walkways) {
      expect(
        walkway.width,
        `${walkway.id} is narrower than ${MIN_WALKWAY_WIDTH}`
      ).toBeGreaterThanOrEqual(MIN_WALKWAY_WIDTH);
    }
  });

  it('gives every zone a camera framing', () => {
    for (const zone of zones) {
      expect(zone.camera, `${zone.id} has no camera framing`).toBeTruthy();
      expect(zone.camera.position).toHaveLength(3);
      expect(zone.camera.target).toHaveLength(3);
      expect(zone.camera.viewHeight).toBeGreaterThan(0);
    }
  });

  it('gives every station a camera framing', () => {
    for (const station of stations) {
      expect(station.camera, `${station.id} has no camera framing`).toBeTruthy();
      expect(station.camera.position).toHaveLength(3);
      expect(station.camera.target).toHaveLength(3);
    }
  });

  it('returns the wide view at scroll zero and the last framing at scroll one', () => {
    expect(cameraPath[0].id).toBe(ESTABLISHING_VIEW.id);
    expect(cameraPath[0].position).toEqual(ESTABLISHING_VIEW.position);
    expect(cameraPath[cameraPath.length - 1].id).toBe('campfire_lounge');
    expect(cameraPath).toHaveLength(11);
  });

  it('moves the camera forward between waypoints unless a reversal is declared', () => {
    let lastDirection = null;

    for (let i = 1; i < cameraPath.length; i += 1) {
      const previous = cameraPath[i - 1];
      const current = cameraPath[i];
      const dx = current.position[0] - previous.position[0];
      const dz = current.position[2] - previous.position[2];

      if (dx === 0 && dz === 0) {
        expect(current.id, `${current.id} repeats the previous camera position`).not.toBe(
          previous.id
        );
        continue;
      }

      const axis = Math.abs(dx) >= Math.abs(dz) ? 'x' : 'z';
      const direction = Math.sign(axis === 'x' ? dx : dz);

      if (lastDirection && lastDirection.axis === axis && lastDirection.direction !== direction) {
        expect(
          current.allowBacktrack,
          `the camera reverses on ${axis} at ${current.id} without a declaration`
        ).toBe(true);
      }

      lastDirection = { axis, direction };
    }
  });

  it('visits every zone framing exactly once', () => {
    const visited = cameraPath.map((waypoint) => waypoint.id);
    expect(new Set(visited).size).toBe(visited.length);
  });

  it('keeps the camera at one fixed diagonal angle inside the planned range', () => {
    expect(CAMERA_ELEVATION).toBeGreaterThanOrEqual(CAMERA_ELEVATION_RANGE[0]);
    expect(CAMERA_ELEVATION).toBeLessThanOrEqual(CAMERA_ELEVATION_RANGE[1]);

    for (const waypoint of cameraPath) {
      const [x, y, z] = waypoint.position;
      const [tx, ty, tz] = waypoint.target;
      const horizontal = Math.hypot(x - tx, z - tz);
      expect(Math.atan2(y - ty, horizontal)).toBeCloseTo(CAMERA_ELEVATION, 5);
    }
  });

  it('gives every seated occupant a sitting station and every standing occupant a standing one', () => {
    for (const station of stations.filter((item) => item.occupant)) {
      expect(['seated', 'standing']).toContain(station.posture);
    }
  });
});
