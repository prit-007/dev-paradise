export const BUILDING = {
  width: 24,
  depth: 16,
  storeys: 1,
  wallThickness: 0.2,
  partitionThickness: 0.15,
  backWallHeight: 3,
  frontWallHeight: 1.2,
  partitionHeight: 1.4,
  glassHeight: 2.6,
  ceilingHeight: 3,
  entranceGap: { from: -6, to: -4.4 },
};

const halfWidth = BUILDING.width / 2;
const halfDepth = BUILDING.depth / 2;

export const INTERIOR = {
  minX: -halfWidth + BUILDING.wallThickness,
  maxX: halfWidth - BUILDING.wallThickness,
  minZ: -halfDepth + BUILDING.wallThickness,
  maxZ: halfDepth - BUILDING.wallThickness,
};

export const CORRIDOR = {
  id: 'corridor',
  width: 3.4,
  bounds: {
    minX: INTERIOR.minX,
    maxX: INTERIOR.maxX,
    minZ: -1.7,
    maxZ: 1.7,
  },
};

export const DECK_PASSAGE = {
  id: 'deck_passage',
  bounds: {
    minX: 9.3,
    maxX: INTERIOR.maxX,
    minZ: -8,
    maxZ: -1.7,
  },
};

export const WALL_SEGMENTS = [
  {
    id: 'north',
    side: 'back',
    axis: 'x',
    at: -halfDepth + BUILDING.wallThickness / 2,
    from: -halfWidth,
    to: halfWidth,
    height: BUILDING.backWallHeight,
  },
  {
    id: 'west',
    side: 'back',
    axis: 'z',
    at: -halfWidth + BUILDING.wallThickness / 2,
    from: -halfDepth,
    to: halfDepth,
    height: BUILDING.backWallHeight,
  },
  {
    id: 'south_left',
    side: 'front',
    axis: 'x',
    at: halfDepth - BUILDING.wallThickness / 2,
    from: -halfWidth,
    to: BUILDING.entranceGap.from,
    height: BUILDING.frontWallHeight,
  },
  {
    id: 'south_right',
    side: 'front',
    axis: 'x',
    at: halfDepth - BUILDING.wallThickness / 2,
    from: BUILDING.entranceGap.to,
    to: halfWidth,
    height: BUILDING.frontWallHeight,
  },
  {
    id: 'east',
    side: 'front',
    axis: 'z',
    at: halfWidth - BUILDING.wallThickness / 2,
    from: -halfDepth,
    to: halfDepth,
    height: BUILDING.frontWallHeight,
  },
];

export const WALL_GAPS = [
  {
    id: 'entrance',
    wall: 'south',
    side: 'front',
    zone: 'entrance',
    from: BUILDING.entranceGap.from,
    to: BUILDING.entranceGap.to,
  },
];

export const WINDOW_CUTOUTS = [
  { id: 'west_north', wall: 'west', from: -6, to: -1.4, sill: 0.9, height: 1.5 },
  { id: 'west_south', wall: 'west', from: 1.4, to: 6, sill: 0.9, height: 1.5 },
];

export const NORTH_GLAZING = {
  id: 'north_glazing',
  wall: 'north',
  from: -halfWidth,
  to: halfWidth,
  sill: 0.08,
  height: BUILDING.backWallHeight,
  mullionSpacing: 2.4,
};

export const GLASS_DOORS = [
  {
    id: 'leadership_glass_door',
    partition: 'leadership_glass',
    axis: 'z',
    at: -7,
    from: -2.7,
    to: -1.8,
    height: 2.1,
  },
];

export const ENTRANCE_CANOPY = {
  id: 'entrance_canopy',
  from: BUILDING.entranceGap.from,
  to: BUILDING.entranceGap.to,
  depth: 1.5,
  height: 2.75,
  postOffset: 0.16,
};

export const ROOF_ELEMENTS = {
  id: 'roof_solar',
  band: 0.8,
  height: 0.12,
  solarFrom: -6.6,
  solarTo: -2.4,
  solarAt: -11.6,
};

export const SLIDING_DOORS = [
  {
    id: 'deck_sliding_door',
    wall: 'north',
    zone: 'campfire_lounge',
    from: 9.5,
    to: 11.7,
    height: 2.6,
    panels: 2,
  },
];

export const PARTITIONS = [
  { id: 'research_entrance', axis: 'z', at: -7, from: 1.7, to: 7.8 },
  { id: 'entrance_pantry', axis: 'z', at: -3, from: 1.7, to: 7.8 },
  { id: 'pantry_cofounder', axis: 'z', at: 1, from: 1.7, to: 7.8 },
  { id: 'cofounder_communications', axis: 'z', at: 8, from: 1.7, to: 7.8 },
  { id: 'creative_engineering', axis: 'z', at: -2, from: -7.8, to: -1.7 },
  { id: 'server_passage', axis: 'z', at: 9.3, from: -7.8, to: -1.7 },
];

export const GLASS_PARTITIONS = [
  {
    id: 'leadership_glass',
    zone: 'leadership_bay',
    axis: 'z',
    at: -7,
    from: -7.8,
    to: -1.7,
    height: BUILDING.glassHeight,
  },
  {
    id: 'server_glass',
    zone: 'server_bay',
    axis: 'z',
    at: 4.5,
    from: -7.8,
    to: -1.7,
    height: BUILDING.glassHeight,
  },
];

export const ACCENT_BAND = {
  id: 'teal_band',
  color: '#3fb8ad',
  wall: 'north',
  height: 2.62,
  thickness: 0.06,
};
