import { frameAt } from './frames';

export const ZONE_IDS = [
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
];

const bounds = (minX, maxX, minZ, maxZ) => ({ minX, maxX, minZ, maxZ });

const zone = ({ id, name, bounds: area, anchor, floorMaterial, camera, glassPartition = false }) => ({
  id,
  name,
  bounds: area,
  anchor,
  floorMaterial,
  glassPartition,
  camera: frameAt([anchor.x, 0.9, anchor.z], camera),
});

export const zones = [
  zone({
    id: 'research_lab',
    name: 'Research lab',
    bounds: bounds(-11.8, -7, 1.7, 7.8),
    anchor: { x: -9.4, z: 4.75 },
    floorMaterial: 'oak',
    camera: { viewHeight: 12 },
  }),
  zone({
    id: 'entrance',
    name: 'Entrance and reception',
    bounds: bounds(-7, -3, 1.7, 7.8),
    anchor: { x: -5, z: 4.75 },
    floorMaterial: 'oak',
    camera: { viewHeight: 11 },
  }),
  zone({
    id: 'pantry',
    name: 'Pantry',
    bounds: bounds(-3, 1, 1.7, 7.8),
    anchor: { x: -1, z: 4.75 },
    floorMaterial: 'oak',
    camera: { viewHeight: 10 },
  }),
  zone({
    id: 'cofounder_station',
    name: 'Co-founder tech bay',
    bounds: bounds(1, 8, 1.7, 7.8),
    anchor: { x: 4.5, z: 4.75 },
    floorMaterial: 'oak',
    camera: { viewHeight: 13 },
  }),
  zone({
    id: 'communications_desk',
    name: 'Communications desk',
    bounds: bounds(8, 11.8, 1.7, 7.8),
    anchor: { x: 9.9, z: 4.75 },
    floorMaterial: 'oak',
    camera: { viewHeight: 10 },
  }),
  zone({
    id: 'leadership_bay',
    name: 'Leadership bay',
    bounds: bounds(-11.8, -7, -7.8, -1.7),
    anchor: { x: -9.4, z: -4.75 },
    floorMaterial: 'oak',
    camera: { viewHeight: 12 },
    glassPartition: true,
  }),
  zone({
    id: 'creative_corner',
    name: 'Creative corner',
    bounds: bounds(-7, -2, -7.8, -1.7),
    anchor: { x: -4.5, z: -4.75 },
    floorMaterial: 'carpet',
    camera: { viewHeight: 11 },
  }),
  zone({
    id: 'engineering_row',
    name: 'Engineering row',
    bounds: bounds(-2, 4.5, -7.8, -1.7),
    anchor: { x: 1.25, z: -4.75 },
    floorMaterial: 'oak',
    camera: { viewHeight: 12 },
  }),
  zone({
    id: 'server_bay',
    name: 'Server and hosting bay',
    bounds: bounds(4.5, 9.3, -7.8, -1.7),
    anchor: { x: 6.9, z: -4.75 },
    floorMaterial: 'concrete',
    camera: { viewHeight: 10 },
    glassPartition: true,
  }),
  zone({
    id: 'circulation',
    name: 'Central table',
    bounds: bounds(-11.8, 11.8, -1.7, 1.7),
    anchor: { x: 0, z: 0 },
    floorMaterial: 'oak',
    camera: { viewHeight: 12 },
  }),
  zone({
    id: 'campfire_lounge',
    name: 'Campfire deck',
    bounds: bounds(2.5, 18.5, -16, -8),
    anchor: { x: 10.5, z: -12 },
    floorMaterial: 'oak',
    camera: { viewHeight: 14 },
  }),
];

export const zoneById = new Map(zones.map((item) => [item.id, item]));

export const LOUNGE_PATCH = {
  id: 'lounge_carpet',
  material: 'carpet',
  bounds: bounds(-3.2, 3.2, -1.6, 1.6),
};
