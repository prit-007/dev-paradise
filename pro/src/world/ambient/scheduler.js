import { ACCENT_COLORS } from '../data/palette';

export const MAX_SIMULTANEOUS_WALKERS = 3;

const NAV_NODES = {
  leadership_bay: { x: -8.3, z: -2.4 },
  creative_corner: { x: -4.5, z: -2.4 },
  engineering_row: { x: 0.4, z: -2.4 },
  server_bay: { x: 6.9, z: -2.4 },
  research_lab: { x: -8.6, z: 2.2 },
  entrance: { x: -5.2, z: 2.2 },
  pantry: { x: -1.0, z: 3.6 },
  cofounder_station: { x: 4.2, z: 2.2 },
  communications_desk: { x: 9.6, z: 2.2 },
  corridor_west: { x: -8.6, z: 0 },
  corridor_mid_west: { x: -4.5, z: 0 },
  corridor_table_west: { x: -2.8, z: 0 },
  corridor_aisle_south: { x: 0.0, z: 2.05 },
  corridor_table_east: { x: 2.8, z: 0 },
  corridor_mid_east: { x: 4.5, z: 0 },
  corridor_east: { x: 10.55, z: 0 },
  deck_door: { x: 10.55, z: -8.2 },
  campfire_lounge: { x: 10.55, z: -10.2 },
};

const NAV_EDGES = {
  leadership_bay: ['corridor_west'],
  creative_corner: ['corridor_mid_west'],
  engineering_row: ['corridor_table_west', 'corridor_table_east'],
  server_bay: ['corridor_mid_east'],
  research_lab: ['corridor_west'],
  entrance: ['corridor_mid_west'],
  pantry: ['corridor_aisle_south'],
  cofounder_station: ['corridor_mid_east'],
  communications_desk: ['corridor_east'],
  corridor_west: ['leadership_bay', 'research_lab', 'corridor_mid_west'],
  corridor_mid_west: ['creative_corner', 'entrance', 'corridor_west', 'corridor_table_west'],
  corridor_table_west: ['corridor_mid_west', 'engineering_row', 'corridor_aisle_south'],
  corridor_aisle_south: ['pantry', 'corridor_table_west', 'corridor_table_east'],
  corridor_table_east: ['corridor_aisle_south', 'engineering_row', 'corridor_mid_east'],
  corridor_mid_east: ['server_bay', 'cofounder_station', 'corridor_table_east', 'corridor_east'],
  corridor_east: ['communications_desk', 'corridor_mid_east', 'deck_door'],
  deck_door: ['corridor_east', 'campfire_lounge'],
  campfire_lounge: ['deck_door'],
};

const DESTINATIONS = ['pantry', 'campfire_lounge', 'entrance', 'communications_desk', 'leadership_bay'];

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

export function findNavPath(fromZone, toZone) {
  if (fromZone === toZone || !NAV_NODES[fromZone] || !NAV_NODES[toZone]) {
    return [];
  }

  const queue = [[fromZone]];
  const visited = new Set([fromZone]);

  while (queue.length > 0) {
    const chain = queue.shift();
    const current = chain[chain.length - 1];

    if (current === toZone) {
      return chain.map((id) => NAV_NODES[id]);
    }

    for (const neighbor of NAV_EDGES[current] ?? []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...chain, neighbor]);
      }
    }
  }

  return [];
}

export function buildCorridorBreakPath(station, origin, seed = 0) {
  const fromZone = NAV_NODES[station.zone] ? station.zone : 'corridor_aisle_south';
  const candidates = DESTINATIONS.filter((zone) => zone !== fromZone);
  const targetZone =
    station.zone === 'server_bay' || station.zone === 'communications_desk'
      ? 'campfire_lounge'
      : candidates[Math.abs(Math.floor(seed)) % candidates.length] ?? 'pantry';

  const outbound = findNavPath(fromZone, targetZone);
  const inbound = [...outbound].reverse().slice(1);

  return {
    points: [
      { x: origin.x, z: origin.z },
      ...outbound,
      ...inbound,
      { x: origin.x, z: origin.z },
    ],
    speed: 1.35,
    arrivalState: station.posture === 'seated' ? 'idle_sit' : 'idle_stand',
  };
}

const MEETUP_SPOTS = {
  'rajvi-adesara': { x: -2.2, z: 0 },
  'vivek-khunt': { x: -1.2, z: -1.35 },
  'meet-parekh': { x: 0.0, z: -1.35 },
  'bhargav-bhagiya': { x: 1.2, z: -1.35 },
  'samarth-mehta': { x: -1.2, z: 1.35 },
  'nilay-dhandhukiya': { x: 0.0, z: 1.35 },
  'prit-vasani': { x: 1.2, z: 1.35 },
};

export function isMeetupActive(date = new Date()) {
  const minutes = date.getMinutes();
  return minutes < 3;
}

export function meetupPathFor(characterId, station, origin) {
  const fromZone = NAV_NODES[station.zone] ? station.zone : 'corridor_aisle_south';
  const spot = MEETUP_SPOTS[characterId] ?? { x: -2.4, z: 0 };
  const outbound = findNavPath(fromZone, 'corridor_aisle_south');
  const inbound = [...outbound].reverse().slice(1);

  return {
    points: [
      { x: origin.x, z: origin.z },
      ...outbound,
      spot,
      ...inbound,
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
