import { zones } from './zones';

export const LABEL_MODE = 'hover';

const HEIGHTS = {
  entrance: 1.9,
  pantry: 1.9,
  research_lab: 2,
  cofounder_station: 2.1,
  communications_desk: 1.9,
  leadership_bay: 2.1,
  creative_corner: 2,
  engineering_row: 2,
  server_bay: 2.1,
  circulation: 2.2,
  campfire_lounge: 2.2,
};

export const LABEL_ANCHORS = zones.map((zone) => ({
  id: `label_${zone.id}`,
  zone: zone.id,
  text: zone.name,
  anchor: { x: zone.anchor.x, z: zone.anchor.z },
  position: [zone.anchor.x, HEIGHTS[zone.id] ?? 2, zone.anchor.z],
  visibleByDefault: false,
}));
