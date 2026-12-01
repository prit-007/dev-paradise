import { ACCENT_COLORS } from '../data/palette';

export const MAX_SIMULTANEOUS_WALKERS = 3;

const PANTRY_TARGET = { x: -1.0, z: 4.0 };
const CAMPFIRE_TARGET = { x: 8.6, z: -11.5 };
const CORRIDOR_Y = 0;
const DECK_PASSAGE_X = 10.55;

const activeWalkers = new Set();

export function requestWalkSlot(characterId) {
  if (activeWalkers.has(characterId)) {
    return true;
  }

  if (activeWalkers.size >= MAX_SIMULTANEOUS_WALKERS) {
    return false;
  }

  activeWalkers.add(characterId);
  return true;
}

export function releaseWalkSlot(characterId) {
  activeWalkers.delete(characterId);
}

export function activeWalkerCount() {
  return activeWalkers.size;
}

export function clearWalkSlots() {
  activeWalkers.clear();
}

export function buildCorridorBreakPath(station, origin) {
  const toDeck =
    station.zone === 'server_bay' ||
    station.zone === 'communications_desk' ||
    station.zone === 'cofounder_station';

  if (toDeck) {
    return {
      points: [
        { x: origin.x, z: origin.z },
        { x: origin.x, z: CORRIDOR_Y },
        { x: DECK_PASSAGE_X, z: CORRIDOR_Y },
        { x: DECK_PASSAGE_X, z: -8.0 },
        CAMPFIRE_TARGET,
        { x: DECK_PASSAGE_X, z: -8.0 },
        { x: DECK_PASSAGE_X, z: CORRIDOR_Y },
        { x: origin.x, z: CORRIDOR_Y },
        { x: origin.x, z: origin.z },
      ],
      speed: 1.35,
      arrivalState: station.posture === 'seated' ? 'idle_sit' : 'idle_stand',
    };
  }

  return {
    points: [
      { x: origin.x, z: origin.z },
      { x: origin.x, z: CORRIDOR_Y },
      { x: PANTRY_TARGET.x, z: CORRIDOR_Y },
      PANTRY_TARGET,
      { x: PANTRY_TARGET.x, z: CORRIDOR_Y },
      { x: origin.x, z: CORRIDOR_Y },
      { x: origin.x, z: origin.z },
    ],
    speed: 1.35,
    arrivalState: station.posture === 'seated' ? 'idle_sit' : 'idle_stand',
  };
}

export function serverLedIntensity(time, row, column) {
  const seed = row * 7 + column * 13;
  const wave = Math.sin(time * 2.4 + seed * 0.9) * 0.5 + 0.5;
  const pulse = Math.sin(time * 5.7 + seed * 1.7) > 0.25 ? 1 : 0.35;
  return 0.7 + wave * 0.9 * pulse;
}

export function rgbStripAccent(time, band = 'day') {
  const speed = band === 'night' || band === 'evening' ? 0.55 : 0.25;
  const mix = Math.sin(time * speed) * 0.5 + 0.5;
  return {
    primary: mix > 0.5 ? ACCENT_COLORS.teal : ACCENT_COLORS.amber,
    intensity: band === 'night' ? 1.35 : band === 'evening' ? 1.15 : 0.9,
  };
}
