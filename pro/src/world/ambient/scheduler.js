import { ACCENT_COLORS } from '../data/palette';
import { toIst } from '../data/timeOfDay';

export const MAX_SIMULTANEOUS_WALKERS = 3;

export const NAV_NODES = {
  leadership_bay: { x: -8.3, z: -2.4 },
  creative_corner: { x: -4.5, z: -2.4 },
  engineering_row: { x: 0.4, z: -2.4 },
  server_bay: { x: 6.9, z: -2.4 },
  research_lab: { x: -8.0, z: 2.2 },
  research_bench: { x: -8.0, z: 4.6 },
  entrance: { x: -4.5, z: 2.2 },
  pantry: { x: 0.25, z: 6.15 },
  cofounder_station: { x: 4.5, z: 2.2 },
  communications_desk: { x: 9.6, z: 2.2 },
  corridor_west: { x: -8.0, z: 0 },
  corridor_mid_west: { x: -4.5, z: 0 },
  corridor_table_west: { x: -2.8, z: 0 },
  corridor_south_west: { x: -2.8, z: 2.05 },
  corridor_aisle_south: { x: 0.25, z: 2.05 },
  corridor_south_east: { x: 2.8, z: 2.05 },
  corridor_table_east: { x: 2.8, z: 0 },
  corridor_mid_east: { x: 4.5, z: 0 },
  corridor_east: { x: 10.55, z: 0 },
  deck_door: { x: 10.55, z: -8.2 },
  campfire_lounge: { x: 10.55, z: -10.2 },
};

const STATION_EXIT_WAYPOINTS = {
  leadership_bay: [{ x: -8.3, z: -6.9 }],
  creative_corner: [
    { x: -4.5, z: -6.35 },
    { x: -5.85, z: -6.35 },
    { x: -5.85, z: -2.4 },
  ],
  engineering_row: [
    { x: 0.4, z: -6.35 },
    { x: 1.85, z: -6.35 },
    { x: 1.85, z: -2.4 },
  ],
  server_bay: [
    { x: 6.9, z: -6.25 },
    { x: 5.55, z: -6.25 },
    { x: 5.55, z: -2.4 },
  ],
  research_lab: [{ x: -8.0, z: 4.6 }],
  cofounder_station: [{ x: 3.15, z: 2.2 }],
  communications_desk: [],
};

const NAV_EDGES = {
  leadership_bay: ['corridor_west'],
  creative_corner: ['corridor_mid_west'],
  engineering_row: ['corridor_table_west', 'corridor_table_east'],
  server_bay: ['corridor_mid_east'],
  research_lab: ['corridor_west', 'research_bench'],
  research_bench: ['research_lab'],
  entrance: ['corridor_mid_west'],
  pantry: ['corridor_aisle_south'],
  cofounder_station: ['corridor_mid_east'],
  communications_desk: ['corridor_east'],
  corridor_west: ['leadership_bay', 'research_lab', 'corridor_mid_west'],
  corridor_mid_west: ['creative_corner', 'entrance', 'corridor_west', 'corridor_table_west'],
  corridor_table_west: ['corridor_mid_west', 'engineering_row', 'corridor_south_west'],
  corridor_south_west: ['corridor_table_west', 'corridor_aisle_south'],
  corridor_aisle_south: ['pantry', 'corridor_south_west', 'corridor_south_east'],
  corridor_south_east: ['corridor_aisle_south', 'corridor_table_east'],
  corridor_table_east: ['corridor_south_east', 'engineering_row', 'corridor_mid_east'],
  corridor_mid_east: ['server_bay', 'cofounder_station', 'corridor_table_east', 'corridor_east'],
  corridor_east: ['communications_desk', 'corridor_mid_east', 'deck_door'],
  deck_door: ['corridor_east', 'campfire_lounge'],
  campfire_lounge: ['deck_door'],
};

export const GAIT_PROFILES = {
  'rajvi-adesara': { armSwing: 0.35, strideLength: 0.42, headTilt: 0.02, speed: 1.25 },
  'vivek-khunt': { armSwing: 0.52, strideLength: 0.5, headTilt: -0.06, speed: 1.55 },
  'meet-parekh': { armSwing: 0.44, strideLength: 0.46, headTilt: 0.04, speed: 1.2 },
  'samarth-mehta': { armSwing: 0.48, strideLength: 0.48, headTilt: 0.03, speed: 1.35 },
  'nilay-dhandhukiya': { armSwing: 0.32, strideLength: 0.38, headTilt: -0.02, speed: 1.1 },
  'bhargav-bhagiya': { armSwing: 0.5, strideLength: 0.48, headTilt: 0.0, speed: 1.48 },
  'prit-vasani': { armSwing: 0.28, strideLength: 0.44, headTilt: 0.01, speed: 1.3 },
};

export const SIGNATURE_LOOP_TARGETS = {
  'rajvi-adesara': 'entrance',
  'vivek-khunt': 'pantry',
  'meet-parekh': 'campfire_lounge',
  'samarth-mehta': 'corridor_aisle_south',
  'nilay-dhandhukiya': 'research_bench',
  'bhargav-bhagiya': 'pantry',
  'prit-vasani': 'campfire_lounge',
};

export const WEEKDAY_SCHEDULE = [
  { id: 'early_arrival', startMin: 390, durationMin: 5, zone: 'entrance', who: ['rajvi-adesara', 'prit-vasani'] },
  { id: 'coffee_huddle_am', startMin: 630, durationMin: 6, zone: 'pantry', who: ['vivek-khunt', 'bhargav-bhagiya', 'meet-parekh'] },
  { id: 'reading_break', startMin: 690, durationMin: 15, zone: 'research_lab', who: ['nilay-dhandhukiya'] },
  {
    id: 'campfire_jam_noon',
    startMin: 720,
    durationMin: 15,
    zone: 'campfire_lounge',
    who: [
      'rajvi-adesara',
      'vivek-khunt',
      'bhargav-bhagiya',
      'meet-parekh',
      'samarth-mehta',
      'nilay-dhandhukiya',
      'prit-vasani',
    ],
  },
  { id: 'lunch', startMin: 780, durationMin: 20, zone: 'corridor_aisle_south', who: ['samarth-mehta', 'prit-vasani'] },
  {
    id: 'all_hands_table',
    startMin: 840,
    durationMin: 15,
    zone: 'corridor_aisle_south',
    who: [
      'rajvi-adesara',
      'vivek-khunt',
      'bhargav-bhagiya',
      'meet-parekh',
      'samarth-mehta',
      'nilay-dhandhukiya',
      'prit-vasani',
    ],
  },
  { id: 'coffee_huddle_pm', startMin: 930, durationMin: 5, zone: 'pantry', who: ['rajvi-adesara', 'samarth-mehta', 'vivek-khunt'] },
  {
    id: 'campfire_jam_afternoon',
    startMin: 960,
    durationMin: 15,
    zone: 'campfire_lounge',
    who: [
      'rajvi-adesara',
      'vivek-khunt',
      'bhargav-bhagiya',
      'meet-parekh',
      'samarth-mehta',
      'nilay-dhandhukiya',
      'prit-vasani',
    ],
  },
  { id: 'standup', startMin: 990, durationMin: 10, zone: 'corridor_aisle_south', who: ['rajvi-adesara', 'meet-parekh', 'nilay-dhandhukiya', 'prit-vasani'] },
  {
    id: 'campfire_jam',
    startMin: 1110,
    durationMin: 30,
    zone: 'campfire_lounge',
    who: [
      'rajvi-adesara',
      'vivek-khunt',
      'bhargav-bhagiya',
      'meet-parekh',
      'samarth-mehta',
      'nilay-dhandhukiya',
      'prit-vasani',
    ],
  },
  { id: 'walk_back', startMin: 1170, durationMin: 10, zone: 'campfire_lounge', who: ['samarth-mehta', 'nilay-dhandhukiya'] },
  { id: 'night_shift', startMin: 1260, durationMin: 540, zone: 'station', who: ['vivek-khunt', 'prit-vasani'] },
];

export const CAMPFIRE_JAM_SPOTS = {
  'rajvi-adesara': { x: 8.85, z: -12.65 },
  'vivek-khunt': { x: 11.45, z: -13.65 },
  'bhargav-bhagiya': { x: 12.15, z: -12.85 },
  'meet-parekh': { x: 8.85, z: -11.45 },
  'samarth-mehta': { x: 10.5, z: -13.7 },
  'nilay-dhandhukiya': { x: 9.55, z: -13.45 },
  'prit-vasani': { x: 12.25, z: -11.65 },
};

let campfireSetupReady = true;
let campfireSetupProgress = 1;

export const isCampfireSetupReady = () => campfireSetupReady;
export const getCampfireSetupProgress = () => campfireSetupProgress;
export const setCampfireSetupReady = (ready) => {
  campfireSetupReady = Boolean(ready);
  if (!campfireSetupReady) {
    campfireSetupProgress = 0;
  }
};
export const advanceCampfireSetup = (dt) => {
  if (campfireSetupReady && campfireSetupProgress < 1) {
    campfireSetupProgress = Math.min(1, campfireSetupProgress + dt / 4);
  }
};

export const campfireArrivalDelay = (characterId, seed = 0) => {
  if (characterId === 'prit-vasani') {
    return 0;
  }
  const hash = characterId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return 4 + seededRandom(seed + hash) * 14;
};

export const shouldKeepCampfireMess = (seed = 0) => seededRandom(seed + 91) < 0.35;

const MEETUP_SPOTS = {
  'rajvi-adesara': { x: -2.35, z: 0 },
  'vivek-khunt': { x: -1.2, z: -1.95 },
  'meet-parekh': { x: 0.0, z: -1.95 },
  'bhargav-bhagiya': { x: 1.2, z: -1.95 },
  'samarth-mehta': { x: -1.2, z: 1.95 },
  'nilay-dhandhukiya': { x: 0.0, z: 1.95 },
  'prit-vasani': { x: 1.2, z: 1.95 },
};

const activeWalkers = new Set();
const characterPresence = new Map();

export const setCharacterPresence = (characterId, presence) => {
  if (!characterId) {
    return;
  }
  characterPresence.set(characterId, presence);
};

export const findPartnerInZone = (characterId, zone) => {
  if (!zone) {
    return null;
  }
  for (const [otherId, info] of characterPresence.entries()) {
    if (otherId !== characterId && info?.zone === zone && info?.dwelling) {
      return info;
    }
  }
  return null;
};

export const getNearbyWalker = (
  characterId,
  x,
  z,
  radius = 0.85,
  { walkersOnly = false } = {}
) => {
  let closest = null;
  for (const [otherId, info] of characterPresence.entries()) {
    if (otherId === characterId || !info) {
      continue;
    }
    if (walkersOnly && (!info.walking || info.dwelling)) {
      continue;
    }
    const dist = Math.hypot((info.x ?? 0) - x, (info.z ?? 0) - z);
    if (dist < radius && (!closest || dist < closest.dist)) {
      closest = { id: otherId, ...info, dist };
    }
  }
  return closest;
};

export const seededRandom = (seed) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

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

export function getScheduledEvent(date = new Date()) {
  const ist = toIst(date);
  const day = ist.getDay();
  const total = ist.getHours() * 60 + ist.getMinutes();

  if (day === 0 || day === 6) {
    if (total >= 1050) {
      return { id: 'weekend_campfire', zone: 'campfire_lounge', who: ['vivek-khunt', 'bhargav-bhagiya'] };
    }
    if (total >= 540 && total < 1020) {
      return { id: 'weekend_work', zone: 'station', who: ['vivek-khunt', 'bhargav-bhagiya'] };
    }
    return null;
  }

  if (total < 360 || total >= 1260) {
    return { id: 'night_shift', zone: 'station', who: ['vivek-khunt', 'prit-vasani'] };
  }

  for (const event of WEEKDAY_SCHEDULE) {
    if (total >= event.startMin && total < event.startMin + event.durationMin) {
      return event;
    }
  }

  return null;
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

const campfireDetourFor = (characterId, spot) => {
  if (spot.z >= -12.6) {
    return [spot];
  }
  const sideX = spot.x <= 10.2 ? 8.6 : 12.4;
  return [{ x: sideX, z: -10.4 }, { x: sideX, z: spot.z }, spot];
};

const DWELL_FACINGS = {
  pantry: { x: -1.9, z: 7.1 },
  campfire_lounge: { x: 10.5, z: -12.0 },
  corridor_aisle_south: { x: 0.0, z: 0.0 },
  entrance: { x: -5.2, z: 5.0 },
  research_bench: { x: -10.2, z: 4.6 },
};

const PANTRY_COFFEE_SPOTS = {
  'vivek-khunt': { x: -1.65, z: 6.15 },
  'bhargav-bhagiya': { x: -0.75, z: 6.15 },
  'rajvi-adesara': { x: -1.2, z: 6.15 },
  'samarth-mehta': { x: -0.55, z: 6.15 },
};

export function buildCorridorBreakPath(station, origin, seed = 0) {
  const fromZone = NAV_NODES[station.zone] ? station.zone : 'corridor_aisle_south';
  const signatureTarget = SIGNATURE_LOOP_TARGETS[station.occupant] ?? 'pantry';
  const targetZone = signatureTarget === fromZone ? 'pantry' : signatureTarget;

  const exitPoints = STATION_EXIT_WAYPOINTS[fromZone] ?? [];
  const returnPoints = [...exitPoints].reverse();
  const outbound = findNavPath(fromZone, targetZone);
  const destinationSpot =
    targetZone === 'pantry'
      ? PANTRY_COFFEE_SPOTS[station.occupant] ?? { x: -1.5, z: 6.15 }
      : null;
  const fullOutbound = destinationSpot ? [...outbound, destinationSpot] : outbound;
  const inbound = [...fullOutbound].reverse().slice(1);
  const gait = GAIT_PROFILES[station.occupant] ?? { speed: 1.35 };
  const jitter = 0.8 + seededRandom(seed) * 0.4;

  return {
    points: [
      { x: origin.x, z: origin.z },
      ...exitPoints,
      ...fullOutbound,
      ...inbound,
      ...returnPoints,
      { x: origin.x, z: origin.z },
    ],
    speed: gait.speed * jitter,
    arrivalState: station.posture === 'seated' ? 'idle_sit' : 'idle_stand',
    targetZone,
    dwellSeconds: targetZone === 'pantry' ? 7 : 6,
    dwellAt: 0.5,
    dwellFacing: DWELL_FACINGS[targetZone] ?? { x: 0, z: 0 },
  };
}

export function isMeetupActive(date = new Date()) {
  const event = getScheduledEvent(date);
  return (
    event?.id === 'standup' ||
    event?.id === 'all_hands_table' ||
    event?.zone === 'campfire_lounge'
  );
}

export function meetupPathFor(characterId, station, origin, date = new Date()) {
  const event = getScheduledEvent(date);
  const isJam = event?.zone === 'campfire_lounge';
  const fromZone = NAV_NODES[station.zone] ? station.zone : 'corridor_aisle_south';
  const spot = isJam
    ? CAMPFIRE_JAM_SPOTS[characterId] ?? { x: 10.5, z: -12.6 }
    : MEETUP_SPOTS[characterId] ?? { x: -2.35, z: 0 };
  const targetNode = isJam
    ? 'campfire_lounge'
    : spot.z < -1.0
    ? spot.x >= 0
      ? 'corridor_table_east'
      : 'corridor_table_west'
    : Math.abs(spot.z) <= 0.5
    ? 'corridor_table_west'
    : 'corridor_aisle_south';
  const exitPoints = STATION_EXIT_WAYPOINTS[fromZone] ?? [];
  const returnPoints = [...exitPoints].reverse();
  const outbound = findNavPath(fromZone, targetNode);
  const inbound = [...outbound].reverse().slice(1);
  const tableBypass =
    !isJam && spot.z < -1.0
      ? [{ x: targetNode === 'corridor_table_east' ? 2.8 : -2.8, z: spot.z }, spot]
      : [spot];
  const spotRoute = isJam
    ? characterId === 'prit-vasani'
      ? [{ x: 15.1, z: -14.8 }, ...campfireDetourFor(characterId, spot)]
      : campfireDetourFor(characterId, spot)
    : tableBypass;
  const spotReturn = [...spotRoute].slice(0, -1).reverse();
  const gait = GAIT_PROFILES[characterId] ?? { speed: 1.35 };

  return {
    points: [
      { x: origin.x, z: origin.z },
      ...exitPoints,
      ...outbound,
      ...spotRoute,
      ...spotReturn,
      ...inbound,
      ...returnPoints,
      { x: origin.x, z: origin.z },
    ],
    speed: gait.speed,
    arrivalState: station.posture === 'seated' ? 'idle_sit' : 'idle_stand',
    targetZone: isJam ? 'campfire_lounge' : 'corridor_aisle_south',
    dwellSeconds: isJam ? 18 : 8,
    dwellAt: 0.5,
    dwellFacing: DWELL_FACINGS[isJam ? 'campfire_lounge' : 'corridor_aisle_south'] ?? { x: 0, z: 0 },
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
