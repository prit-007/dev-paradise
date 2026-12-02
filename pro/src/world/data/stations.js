import { frameAt } from './frames';
import { ACCENT_COLORS } from './palette';

export const STATION_IDS = [
  'leadership',
  'engineering_a',
  'creative',
  'communications',
  'research',
  'cofounder',
  'server',
  'campfire',
];

const furniture = (options = {}) => ({
  desk: options.desk ?? { asset: 'desk', distance: 0.85, height: 0, color: '#9c7043' },
  chair: options.chair ?? { asset: 'chair_desk', distance: 0, height: 0, color: '#8d949c' },
  monitor: options.monitor ?? {
    asset: 'monitor',
    distance: 0.95,
    height: 0.78,
    color: '#39424e',
  },
  facingArrow: options.facingArrow ?? { size: [0.26, 0.52, 0.26], color: ACCENT_COLORS.teal },
  contactShadow: options.contactShadow ?? { size: 2.4, color: '#0b1220' },
});

export const stations = [
  {
    id: 'leadership',
    zone: 'leadership_bay',
    label: 'Leadership',
    position: { x: -9.4, z: -5.6 },
    standPosition: { x: -10.9, y: 0, z: -6.9 },
    facing: { x: 0, z: 1 },
    standFacing: { x: -1, z: 0 },
    occupant: 'rajvi-adesara',
    posture: 'standing',
    camera: frameAt([-9.4, 0.9, -6.2], { viewHeight: 8 }),
    furniture: furniture(),
  },
  {
    id: 'engineering_a',
    zone: 'engineering_row',
    label: 'Engineering',
    position: { x: 0.4, z: -5.6 },
    facing: { x: 0, z: 1 },
    occupant: 'vivek-khunt',
    posture: 'seated',
    camera: frameAt([0.4, 0.9, -6.2], { viewHeight: 8 }),
    furniture: furniture({
      monitor: { asset: 'monitor', distance: 0.95, height: 0.78, color: '#39424e', dual: true },
    }),
  },
  {
    id: 'creative',
    zone: 'creative_corner',
    label: 'Creative',
    position: { x: -4.5, z: -5.6 },
    facing: { x: 0, z: 1 },
    occupant: 'meet-parekh',
    posture: 'seated',
    camera: frameAt([-4.5, 0.9, -6.2], { viewHeight: 8 }),
    furniture: furniture({
      monitor: { asset: 'monitor', distance: 0.95, height: 0.78, color: '#39424e', dual: true },
    }),
  },
  {
    id: 'communications',
    zone: 'communications_desk',
    label: 'Communications',
    position: { x: 9.9, z: 5.6 },
    standPosition: { x: 9.6, y: 0.18, z: 2.55 },
    facing: { x: 0, z: -1 },
    standFacing: { x: 0, z: -1 },
    occupant: 'samarth-mehta',
    posture: 'standing',
    camera: frameAt([9.9, 0.9, 6.2], { viewHeight: 8 }),
    furniture: furniture(),
  },
  {
    id: 'research',
    zone: 'research_lab',
    label: 'Research',
    position: { x: -9.4, z: 5.6 },
    standPosition: { x: -10.0, y: 0, z: 4.6 },
    facing: { x: 0, z: -1 },
    standFacing: { x: -1, z: 0 },
    occupant: 'nilay-dhandhukiya',
    posture: 'standing',
    camera: frameAt([-9.4, 0.9, 6.2], { viewHeight: 8 }),
    furniture: furniture(),
  },
  {
    id: 'cofounder',
    zone: 'cofounder_station',
    label: 'Co-founder',
    position: { x: 2.9, z: 4.6 },
    standPosition: { x: 3.15, y: 0, z: 4.35 },
    facing: { x: 1, z: 0 },
    standFacing: { x: -1, z: 0 },
    occupant: 'prit-vasani',
    posture: 'standing',
    camera: frameAt([4.5, 0.9, 6.2], { viewHeight: 8 }),
    furniture: furniture({
      desk: { asset: 'desk', distance: 0.85, height: 0.22, color: '#9c7043' },
      monitor: { asset: 'monitor', distance: 0.95, height: 1.0, color: '#39424e' },
    }),
  },
  {
    id: 'server',
    zone: 'server_bay',
    label: 'Server bay',
    position: { x: 6.9, z: -5.5 },
    facing: { x: 0, z: 1 },
    occupant: 'bhargav-bhagiya',
    posture: 'seated',
    camera: frameAt([6.9, 0.9, -6.1], { viewHeight: 8 }),
    furniture: furniture({
      monitor: { asset: 'monitor', distance: 0.95, height: 0.78, color: '#39424e', dual: true },
    }),
  },
  {
    id: 'campfire',
    zone: 'campfire_lounge',
    label: 'Campfire pit',
    position: { x: 10.5, z: -10.6 },
    facing: { x: 0, z: -1 },
    occupant: null,
    posture: 'standing',
    camera: frameAt([10.5, 0.9, -12], { viewHeight: 10 }),
    furniture: furniture(),
  },
];

export const stationById = new Map(stations.map((station) => [station.id, station]));

export const stationByOccupant = new Map(
  stations.filter((station) => station.occupant).map((station) => [station.id, station])
);

export const stationByZone = new Map(stations.map((station) => [station.zone, station]));
