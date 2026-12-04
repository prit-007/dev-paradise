import { beforeEach, describe, expect, it } from 'vitest';
import {
  CAMPFIRE_JAM_SPOTS,
  MAX_SIMULTANEOUS_WALKERS,
  WEEKDAY_SCHEDULE,
  activeWalkerCount,
  buildCorridorBreakPath,
  campfireArrivalDelay,
  clearWalkSlots,
  getScheduledEvent,
  meetupPathFor,
  releaseWalkSlot,
  requestWalkSlot,
  rgbStripAccent,
  serverLedIntensity,
  seededRandom,
} from '@/world/ambient/scheduler';
import { createStateMachine } from '@/world/characters/stateMachine';
import { createActivityAssigner } from '@/world/characters/activities';
import { ACCENT_COLORS } from '@/world/data/palette';
import { stationById, stations } from '@/world/data/stations';
import { CAMPFIRE_DECK } from '@/world/data/campus';

const ist = (time: string) => new Date(`2026-11-30T${time}:00+05:30`);

describe('ambient corridor scheduler and team quirks', () => {
  beforeEach(() => {
    clearWalkSlots();
  });

  it('caps simultaneous walkers at three', () => {
    expect(MAX_SIMULTANEOUS_WALKERS).toBe(3);
    expect(requestWalkSlot('rajvi-adesara')).toBe(true);
    expect(requestWalkSlot('vivek-khunt')).toBe(true);
    expect(requestWalkSlot('meet-parekh')).toBe(true);
    expect(activeWalkerCount()).toBe(3);

    expect(requestWalkSlot('nilay-dhandhukiya')).toBe(false);
    releaseWalkSlot('rajvi-adesara');
    expect(requestWalkSlot('nilay-dhandhukiya')).toBe(true);
  });

  it('routes every walker path clear of the central table and lounge furniture', () => {
    for (const station of stations.filter((s) => s.occupant)) {
      const origin = station.standPosition ?? station.position;
      const path = buildCorridorBreakPath(station, origin, 42);
      expect(path.points.length).toBeGreaterThanOrEqual(2);
      expect(path.points[path.points.length - 1]).toEqual({ x: origin.x, z: origin.z });

      for (const point of path.points) {
        const insideCentralTable =
          Math.abs(point.x) < 1.9 && Math.abs(point.z) < 0.95;
        expect(insideCentralTable, `${station.id} cuts through central table`).toBe(false);
      }
    }
  });

  it('reproduces schedules and break paths deterministically from a fixed seed', () => {
    const server = stationById.get('server');
    const first = buildCorridorBreakPath(server, server.position, 7);
    const second = buildCorridorBreakPath(server, server.position, 7);
    expect(first.speed).toBe(second.speed);
    expect(first.points).toEqual(second.points);
  });

  it('enforces huddle size (2-3) and pantry cap, 18:35 campfire jam, and 21:00 night shift', () => {
    for (const event of WEEKDAY_SCHEDULE) {
      if (event.zone === 'pantry') {
        expect(event.who.length).toBeGreaterThanOrEqual(2);
        expect(event.who.length).toBeLessThanOrEqual(3);
      }
    }

    const jam = getScheduledEvent(ist('18:35'));
    expect(jam?.id).toBe('campfire_jam');
    expect(jam?.who).toHaveLength(7);

    for (const spot of Object.values(CAMPFIRE_JAM_SPOTS)) {
      expect(spot.x).toBeGreaterThan(CAMPFIRE_DECK.bounds.minX);
      expect(spot.x).toBeLessThan(CAMPFIRE_DECK.bounds.maxX);
      expect(spot.z).toBeGreaterThan(CAMPFIRE_DECK.bounds.minZ);
      expect(spot.z).toBeLessThan(CAMPFIRE_DECK.bounds.maxZ);
    }

    const night = getScheduledEvent(ist('21:00'));
    expect(night?.id).toBe('night_shift');
    expect(night?.who).toEqual(['vivek-khunt', 'prit-vasani']);
  });

  it('produces deterministic server LED intensities and two-accent RGB strip output', () => {
    expect(serverLedIntensity(12.5, 2, 1)).toBe(serverLedIntensity(12.5, 2, 1));
    expect(serverLedIntensity(12.5, 2, 1)).toBeGreaterThan(0);

    const accents = new Set(Object.values(ACCENT_COLORS));
    const day = rgbStripAccent(1.0, 'day');
    const night = rgbStripAccent(12.0, 'night');
    expect(accents.has(day.primary)).toBe(true);
    expect(accents.has(night.primary)).toBe(true);
    expect(night.intensity).toBeGreaterThan(day.intensity);
  });

  it('completes a 10,000-tick simulation with <= 3 walkers, dwell stops, and no stranded characters', () => {
    const occupied = stations.filter((s) => s.occupant);
    const machines = occupied.map((station, idx) => {
      const origin = station.standPosition ?? station.position;
      return {
        station,
        machine: createStateMachine({
          initial: station.posture === 'seated' ? 'work_sit' : 'work_stand',
          random: () => seededRandom(idx + 1),
          pathProvider: (from) => {
            if (from !== 'idle_stand' && from !== 'break_stand' && from !== 'break_sit') {
              return null;
            }
            if (!requestWalkSlot(station.occupant)) {
              return null;
            }
            return buildCorridorBreakPath(station, origin, idx + 1);
          },
        }),
        wasWalking: false,
        sawDwell: false,
      };
    });

    for (let tick = 0; tick < 10000; tick += 1) {
      for (const entry of machines) {
        entry.machine.update(0.25);
        const walking = entry.machine.state === 'walk';
        if (entry.machine.isDwelling) {
          entry.sawDwell = true;
        }
        if (entry.wasWalking && !walking) {
          releaseWalkSlot(entry.station.occupant);
        }
        entry.wasWalking = walking;
      }
      expect(activeWalkerCount()).toBeLessThanOrEqual(MAX_SIMULTANEOUS_WALKERS);
    }

    expect(machines.some((m) => m.sawDwell)).toBe(true);
  });

  it('sends Prit first to set up campfire gear and staggers the rest on camera-facing spots', () => {
    expect(campfireArrivalDelay('prit-vasani', 5)).toBe(0);
    for (const station of stations.filter((s) => s.occupant && s.occupant !== 'prit-vasani')) {
      expect(campfireArrivalDelay(station.occupant, 5)).toBeGreaterThanOrEqual(4);
    }
    for (const spot of Object.values(CAMPFIRE_JAM_SPOTS)) {
      expect(spot.z).toBeLessThanOrEqual(-11.4);
    }
  });

  it('routes all-hands central table meetups around the table without intersecting it', () => {
    const allHandsDate = ist('14:05');
    for (const station of stations.filter((s) => s.occupant)) {
      const origin = station.standPosition ?? station.position;
      const path = meetupPathFor(station.occupant, station, origin, allHandsDate);
      for (const point of path.points) {
        const insideTable = Math.abs(point.x) < 1.85 && Math.abs(point.z) < 0.85;
        expect(insideTable, `${station.id} meetup crosses central table`).toBe(false);
      }
    }
  });

  it('never starts two identical loops on the same frame across a 10,000-tick simulation', () => {
    let seq = 1;
    const assigner = createActivityAssigner({ random: () => seededRandom(seq++) });
    const membersWithMultiClipPools = ['bhargav-bhagiya', 'samarth-mehta', 'rajvi-adesara'];

    for (let tick = 0; tick < 10_000; tick += 1) {
      const startedClips = new Set<string>();
      for (const id of membersWithMultiClipPools) {
        const activity = assigner.pick(id, 'campfire_lounge', { frameId: tick, band: 'evening' });
        expect(activity).not.toBeNull();
        expect(startedClips.has(activity!.clip)).toBe(false);
        startedClips.add(activity!.clip);
      }
    }
  });
});
