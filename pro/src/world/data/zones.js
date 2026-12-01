import { frameAt } from './frames';

export const ZONE_IDS = [
  'entrance',
  'leadership_bay',
  'engineering_row',
  'creative_corner',
  'communications_desk',
  'research_lab',
  'cofounder_station',
  'pantry',
  'campfire_lounge',
  'circulation',
];

export const ZONE_COLORS = {
  entrance: '#38bdf8',
  leadership_bay: '#a78bfa',
  engineering_row: '#34d399',
  creative_corner: '#fb7185',
  communications_desk: '#fbbf24',
  research_lab: '#22d3ee',
  cofounder_station: '#f472b6',
  pantry: '#facc15',
  campfire_lounge: '#fb923c',
  circulation: '#94a3b8',
};

const bounds = (minX, maxX, minZ, maxZ) => ({ minX, maxX, minZ, maxZ });

export const zones = [
  {
    id: 'entrance',
    name: 'Entrance and reception',
    bounds: bounds(-5, 1, 5.5, 11),
    anchor: { x: -2, z: 8.25 },
    color: ZONE_COLORS.entrance,
    camera: frameAt([-2, 0.9, 8.25], { viewHeight: 13 }),
  },
  {
    id: 'leadership_bay',
    name: 'Leadership bay',
    bounds: bounds(-16, -7, 5.5, 11),
    anchor: { x: -11.5, z: 8.25 },
    color: ZONE_COLORS.leadership_bay,
    camera: frameAt([-11.5, 0.9, 8.25], { viewHeight: 13 }),
  },
  {
    id: 'engineering_row',
    name: 'Engineering row',
    bounds: bounds(-16, -7, -3.5, 3.5),
    anchor: { x: -11.5, z: 0 },
    color: ZONE_COLORS.engineering_row,
    camera: frameAt([-11.5, 0.9, 0], { viewHeight: 13 }),
  },
  {
    id: 'creative_corner',
    name: 'Creative corner',
    bounds: bounds(-16, -7, -11, -5.5),
    anchor: { x: -11.5, z: -8.25 },
    color: ZONE_COLORS.creative_corner,
    camera: frameAt([-11.5, 0.9, -8.25], { viewHeight: 13 }),
  },
  {
    id: 'communications_desk',
    name: 'Communications desk',
    bounds: bounds(-5, 1, -11, -5.5),
    anchor: { x: -2, z: -8.25 },
    color: ZONE_COLORS.communications_desk,
    camera: frameAt([-2, 0.9, -8.25], { viewHeight: 13 }),
  },
  {
    id: 'research_lab',
    name: 'Research lab',
    bounds: bounds(3, 16, -11, -5.5),
    anchor: { x: 9.5, z: -8.25 },
    color: ZONE_COLORS.research_lab,
    camera: frameAt([9.5, 0.9, -8.25], { viewHeight: 13 }),
  },
  {
    id: 'cofounder_station',
    name: 'Co-founder station',
    bounds: bounds(3, 16, -3.5, 3.5),
    anchor: { x: 9.5, z: 0 },
    color: ZONE_COLORS.cofounder_station,
    camera: frameAt([9.5, 0.9, 0], { viewHeight: 13 }),
  },
  {
    id: 'pantry',
    name: 'Pantry',
    bounds: bounds(3, 16, 5.5, 11),
    anchor: { x: 9.5, z: 8.25 },
    color: ZONE_COLORS.pantry,
    camera: frameAt([9.5, 0.9, 8.25], { viewHeight: 13 }),
  },
  {
    id: 'campfire_lounge',
    name: 'Campfire lounge',
    bounds: bounds(-5, 1, -3.5, 3.5),
    anchor: { x: -2, z: 0 },
    color: ZONE_COLORS.campfire_lounge,
    camera: frameAt([-2, 0.9, 0], { viewHeight: 13 }),
  },
  {
    id: 'circulation',
    name: 'Circulation',
    bounds: bounds(-16, 16, -11, 11),
    anchor: { x: 0, z: 0 },
    color: ZONE_COLORS.circulation,
    camera: frameAt([0, 0.9, 0], { viewHeight: 17 }),
  },
];

export const zoneById = new Map(zones.map((zone) => [zone.id, zone]));
