import { frameAt } from './frames';

export const STATION_IDS = [
  'leadership',
  'engineering_a',
  'engineering_b',
  'creative',
  'communications',
  'research',
  'cofounder',
  'campfire',
];

export const stations = [
  {
    id: 'leadership',
    zone: 'leadership_bay',
    label: 'Leadership',
    position: { x: -13, z: 8 },
    facing: { x: 0, z: -1 },
    occupant: 'rajvi-adesara',
    posture: 'seated',
    camera: frameAt([-13, 0.9, 8], { viewHeight: 11 }),
  },
  {
    id: 'engineering_a',
    zone: 'engineering_row',
    label: 'Engineering A',
    position: { x: -13, z: 1.5 },
    facing: { x: 1, z: 0 },
    occupant: 'vivek-khunt',
    posture: 'seated',
    camera: frameAt([-13, 0.9, 1.5], { viewHeight: 11 }),
  },
  {
    id: 'engineering_b',
    zone: 'engineering_row',
    label: 'Engineering B',
    position: { x: -13, z: -1.5 },
    facing: { x: 1, z: 0 },
    occupant: 'bhargav-bhagiya',
    posture: 'seated',
    camera: frameAt([-13, 0.9, -1.5], { viewHeight: 11 }),
  },
  {
    id: 'creative',
    zone: 'creative_corner',
    label: 'Creative',
    position: { x: -12, z: -8.5 },
    facing: { x: 0, z: 1 },
    occupant: 'meet-parekh',
    posture: 'seated',
    camera: frameAt([-12, 0.9, -8.5], { viewHeight: 11 }),
  },
  {
    id: 'communications',
    zone: 'communications_desk',
    label: 'Communications',
    position: { x: -2, z: -8.5 },
    facing: { x: 0, z: 1 },
    occupant: 'samarth-mehta',
    posture: 'seated',
    camera: frameAt([-2, 0.9, -8.5], { viewHeight: 11 }),
  },
  {
    id: 'research',
    zone: 'research_lab',
    label: 'Research',
    position: { x: 7, z: -8.5 },
    facing: { x: 0, z: 1 },
    occupant: 'nilay-dhandhukiya',
    posture: 'seated',
    camera: frameAt([7, 0.9, -8.5], { viewHeight: 11 }),
  },
  {
    id: 'cofounder',
    zone: 'cofounder_station',
    label: 'Co-founder',
    position: { x: 7, z: 0 },
    facing: { x: -1, z: 0 },
    occupant: 'prit-vasani',
    posture: 'seated',
    camera: frameAt([7, 0.9, 0], { viewHeight: 11 }),
  },
  {
    id: 'campfire',
    zone: 'campfire_lounge',
    label: 'Campfire pit',
    position: { x: -2, z: 0 },
    facing: { x: 0, z: 1 },
    occupant: null,
    posture: 'standing',
    camera: frameAt([-2, 0.6, 0], { viewHeight: 15 }),
  },
];

export const stationById = new Map(stations.map((station) => [station.id, station]));

export const stationByOccupant = new Map(
  stations.filter((station) => station.occupant).map((station) => [station.occupant, station])
);
