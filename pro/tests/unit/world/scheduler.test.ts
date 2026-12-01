import { beforeEach, describe, expect, it } from 'vitest';
import {
  MAX_SIMULTANEOUS_WALKERS,
  activeWalkerCount,
  buildCorridorBreakPath,
  clearWalkSlots,
  releaseWalkSlot,
  requestWalkSlot,
  rgbStripAccent,
  serverLedIntensity,
} from '@/world/ambient/scheduler';
import { ACCENT_COLORS } from '@/world/data/palette';
import { stationById } from '@/world/data/stations';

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

  it('routes break paths through the central corridor and deck passage', () => {
    const server = stationById.get('server');
    const deckPath = buildCorridorBreakPath(server, server.position);
    expect(deckPath.points.some((point) => point.z === 0)).toBe(true);
    expect(deckPath.points.some((point) => point.x === 10.55)).toBe(true);
    expect(deckPath.points[deckPath.points.length - 1]).toEqual({
      x: server.position.x,
      z: server.position.z,
    });

    const creative = stationById.get('creative');
    const pantryPath = buildCorridorBreakPath(creative, creative.position);
    expect(pantryPath.points.some((point) => point.z === 0)).toBe(true);
    expect(pantryPath.points[pantryPath.points.length - 1]).toEqual({
      x: creative.position.x,
      z: creative.position.z,
    });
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
});
