import { BUILDING } from './building';

export const CAMPUS = {
  id: 'campus',
  width: 60,
  depth: 44,
};

export const LAWN = {
  id: 'lawn',
  width: 520,
  depth: 520,
  segments: 80,
  horizonDrop: 9,
};

export const DECK_TERRACE = -0.45;

export const CAMPFIRE_DECK = {
  id: 'campfire_deck',
  bounds: { minX: 2.5, maxX: 18.5, minZ: -16, maxZ: -8 },
  floorLevel: 0,
  deckHeight: 0.22,
  supports: [],
};

export const ENTRANCE_PATH = {
  id: 'entrance_path',
  from: { x: -5.2, z: 14.5 },
  to: { x: -5.2, z: 8 },
  width: 2.4,
};

export const BRIDGE = {
  id: 'bridge',
  position: { x: -20.5, z: 2 },
  rotation: 0,
  width: 1.8,
  length: 9.4,
  deckLevel: 0.18,
};

export const ROAD = {
  id: 'approach_road',
  z: 17.5,
  width: 500,
  depth: 6.0,
};

export const POND = {
  id: 'pond',
  center: { x: -20.5, z: 2 },
  radius: 4.2,
};

export const CAMPFIRE = {
  id: 'campfire',
  position: { x: 10.5, z: -12 },
  pitRadius: 1.05,
  pitHeight: 0.32,
  flameHeight: 1.2,
};

export const BUILDING_PAD = {
  id: 'building_pad',
  bounds: {
    minX: -BUILDING.width / 2 - 0.35,
    maxX: BUILDING.width / 2 + 0.35,
    minZ: -BUILDING.depth / 2 - 0.35,
    maxZ: BUILDING.depth / 2 + 0.35,
  },
  height: -0.02,
  blend: 1.4,
};

export const PATH_PAD = {
  id: 'path_pad',
  bounds: {
    minX: ENTRANCE_PATH.from.x - ENTRANCE_PATH.width / 2 - 0.45,
    maxX: ENTRANCE_PATH.from.x + ENTRANCE_PATH.width / 2 + 0.45,
    minZ: ENTRANCE_PATH.to.z - 0.6,
    maxZ: ENTRANCE_PATH.from.z + 0.6,
  },
  height: 0,
  blend: 1.3,
};

export const POND_PAD = {
  id: 'pond_pad',
  center: POND.center,
  radius: POND.radius + 1.1,
  height: -0.45,
  blend: 2.4,
};

const smooth = (edge0, edge1, value) => {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

export function campusHeight(x, z) {
  const wave =
    Math.sin(x * 0.075) * 0.24 +
    Math.cos(z * 0.065) * 0.2 +
    Math.sin((x + z) * 0.037) * 0.14;

  const padX = BUILDING.width / 2 + 1.5;
  const padZ = BUILDING.depth / 2 + 1.5;
  const outsidePad = Math.max(Math.abs(x) - padX, Math.abs(z) - padZ, 0);
  let height = wave * smooth(0, 7, outsidePad);

  const deckDx = Math.max(
    CAMPFIRE_DECK.bounds.minX - 0.5 - x,
    x - (CAMPFIRE_DECK.bounds.maxX + 0.5)
  );
  const deckDz = Math.max(
    CAMPFIRE_DECK.bounds.minZ - 0.5 - z,
    z - (CAMPFIRE_DECK.bounds.maxZ + 1.5)
  );
  const deckDistance = Math.max(deckDx, deckDz);
  const deckBlend = (1 - smooth(0, 3.5, deckDistance)) * (z <= -6.0 ? 1 : 0);
  height = height * (1 - deckBlend) + DECK_TERRACE * deckBlend;

  const buildingDistance = Math.max(
    BUILDING_PAD.bounds.minX - x,
    x - BUILDING_PAD.bounds.maxX,
    BUILDING_PAD.bounds.minZ - z,
    z - BUILDING_PAD.bounds.maxZ
  );
  const buildingBlend = 1 - smooth(0, BUILDING_PAD.blend, buildingDistance);
  height = height * (1 - buildingBlend) + BUILDING_PAD.height * buildingBlend;

  const pathDistance = Math.max(
    PATH_PAD.bounds.minX - x,
    x - PATH_PAD.bounds.maxX,
    PATH_PAD.bounds.minZ - z,
    z - PATH_PAD.bounds.maxZ
  );
  const pathBlend = 1 - smooth(0, PATH_PAD.blend, pathDistance);
  height = height * (1 - pathBlend) + PATH_PAD.height * pathBlend;

  const pondDistance = Math.hypot(x - POND_PAD.center.x, z - POND_PAD.center.z) - POND_PAD.radius;
  const pondBlend = 1 - smooth(0, POND_PAD.blend, pondDistance);
  height = height * (1 - pondBlend) + POND_PAD.height * pondBlend;

  const horizon = Math.max(0, Math.max(Math.abs(x), Math.abs(z)) - 38);
  height -= smooth(0, 90, horizon) * LAWN.horizonDrop;

  return height;
}

const support = (id, x, z) => ({
  id,
  position: { x, z },
  bottom: Number(campusHeight(x, z).toFixed(3)),
  top: CAMPFIRE_DECK.floorLevel,
});

CAMPFIRE_DECK.supports = [
  support('deck_support_a', 2.65, -8.2),
  support('deck_support_b', 2.65, -12.0),
  support('deck_support_c', 2.65, -15.85),
  support('deck_support_d', 10.5, -8.2),
  support('deck_support_e', 10.5, -12.0),
  support('deck_support_f', 10.5, -15.85),
  support('deck_support_g', 18.35, -8.2),
  support('deck_support_h', 18.35, -12.0),
  support('deck_support_i', 18.35, -15.85),
];

const landscape = (id, type, asset, x, z, scale, rotation = 0) => ({
  id,
  type,
  asset,
  position: { x, y: Number(campusHeight(x, z).toFixed(3)), z },
  baseY: Number(campusHeight(x, z).toFixed(3)),
  scale,
  rotation,
});

export const LANDSCAPING = [
  landscape('tree_west_a', 'tree', 'tree_oak', -25.4, -9.8, 1.05, 0.4),
  landscape('tree_west_b', 'tree', 'tree_default', -22.6, -11.4, 0.95, 1.2),
  landscape('tree_west_c', 'tree', 'tree_pine', -26.1, -6.2, 0.9, 2.1),
  landscape('tree_west_d', 'tree', 'tree_oak', -23.8, -4.6, 1.1, 0.8),
  landscape('tree_west_e', 'tree', 'tree_oak', -24.6, 9.4, 1.1, 0.8),
  landscape('tree_west_f', 'tree', 'tree_default', -21.9, 12.1, 0.95, 1.2),
  landscape('tree_west_g', 'tree', 'tree_pine', -26.2, 14.2, 0.9, 2.4),
  landscape('tree_north_a', 'tree', 'tree_default', -14.2, -19.4, 1, 0.3),
  landscape('tree_north_b', 'tree', 'tree_oak', -10.8, -20.6, 0.9, 1.1),
  landscape('tree_north_c', 'tree', 'tree_pine', -7.4, -19.2, 1, 2.4),
  landscape('tree_north_d', 'tree', 'tree_oak', 21.8, -19, 0.95, 2.4),
  landscape('tree_east_a', 'tree', 'tree_default', 24.6, -7.6, 1.05, 0.6),
  landscape('tree_east_b', 'tree', 'tree_oak', 22.1, -4.4, 0.9, 1.5),
  landscape('tree_east_c', 'tree', 'tree_pine', 25.2, -2.1, 1, 2.8),
  landscape('tree_east_d', 'tree', 'tree_oak', 23.4, 7.6, 1, 1.5),
  landscape('tree_east_e', 'tree', 'tree_default', 25.6, 10.8, 0.9, 0.3),
  landscape('tree_south_a', 'tree', 'tree_oak', -20.4, 18.2, 0.95, 0.9),
  landscape('tree_south_b', 'tree', 'tree_default', -23.1, 15.4, 1, 1.9),
  landscape('tree_south_c', 'tree', 'tree_pine', -17.2, 19.6, 0.85, 0.2),
  landscape('tree_south_d', 'tree', 'tree_default', 25.8, 19.4, 1, 1.9),
  landscape('tree_south_e', 'tree', 'tree_pine', 27.6, 12.6, 0.9, 0.2),
  landscape('tree_south_f', 'tree', 'tree_oak', 21.5, 22, 0.95, 2.6),
  landscape('bush_pond_a', 'bush', 'bush', -16.5, -1.5, 1, 0.5),
  landscape('bush_pond_b', 'bush', 'bush_small', -15.5, 5.5, 1.2, 1.4),
  landscape('bush_pond_c', 'bush', 'bush', -24.5, 6.5, 0.9, 2.2),
  landscape('bush_entrance_a', 'bush', 'bush_small', -8.5, 10.5, 1.1, 0.3),
  landscape('bush_entrance_b', 'bush', 'bush', -2.5, 11.5, 1, 1.8),
  landscape('bush_east_a', 'bush', 'bush_small', 18.5, 5.5, 1.15, 1.1),
  landscape('bush_west_a', 'bush', 'bush', -27.4, -8.2, 1.05, 0.9),
  landscape('bush_north_a', 'bush', 'bush_small', -12.2, -21.4, 1.1, 1.6),
  landscape('rock_pond_a', 'rock', 'rock_large', -25.5, 0.5, 1, 0.4),
  landscape('rock_pond_b', 'rock', 'rock_small', -16.5, 7.5, 1.1, 1.3),
  landscape('rock_south_a', 'rock', 'rock_small', -9.5, 16.5, 1, 2),
  landscape('rock_east_a', 'rock', 'rock_large', 19.5, -13.5, 0.9, 0.7),
];

export const LAMP_POSTS = [
  { id: 'lamp_post_a', position: { x: -7.1, z: 10.5 }, baseY: Number(campusHeight(-7.1, 10.5).toFixed(3)) },
  { id: 'lamp_post_b', position: { x: -3.3, z: 13.5 }, baseY: Number(campusHeight(-3.3, 13.5).toFixed(3)) },
  { id: 'lamp_post_c', position: { x: -7.1, z: 16.5 }, baseY: Number(campusHeight(-7.1, 16.5).toFixed(3)) },
  { id: 'lamp_post_d', position: { x: -3.3, z: 19.5 }, baseY: Number(campusHeight(-3.3, 19.5).toFixed(3)) },
];

export const STRING_LIGHT_POLES = [
  { id: 'string_light_pole_a', position: { x: 3.2, z: -15.4 }, height: 2.4 },
  { id: 'string_light_pole_b', position: { x: 17.8, z: -15.4 }, height: 2.4 },
  { id: 'string_light_pole_c', position: { x: 3.2, z: -8.6 }, height: 2.4 },
  { id: 'string_light_pole_d', position: { x: 17.8, z: -8.6 }, height: 2.4 },
];

export const DECK_RAILING = {
  id: 'deck_railing',
  height: 1.05,
  postSpacing: 2.1,
  edges: [
    { id: 'deck_railing_north', from: { x: 2.9, z: -15.6 }, to: { x: 18.1, z: -15.6 } },
    { id: 'deck_railing_west', from: { x: 2.9, z: -15.6 }, to: { x: 2.9, z: -8.6 } },
    { id: 'deck_railing_east', from: { x: 18.1, z: -15.6 }, to: { x: 18.1, z: -8.6 } },
  ],
};

export const POND_EDGE = {
  id: 'pond_edge',
  stones: 14,
  radius: POND.radius + 0.55,
};

export const ABOVE_ROOF_ALLOWLIST = [
  { id: 'lamp_post', kind: 'lamp_post' },
  { id: 'string_light', kind: 'string_light' },
];

export const PATH_STONES = [
  { id: 'path_stone_a', position: { x: -6.1, z: 9.6 }, rotation: 0.1 },
  { id: 'path_stone_b', position: { x: -4.4, z: 12.4 }, rotation: -0.2 },
  { id: 'path_stone_c', position: { x: -6.2, z: 15.2 }, rotation: 0.3 },
  { id: 'path_stone_d', position: { x: -4.5, z: 18.1 }, rotation: -0.1 },
  { id: 'path_stone_e', position: { x: -5.9, z: 20.8 }, rotation: 0.2 },
];

export const HILLS = [
  { id: 'hill_a', position: { x: -70, z: -70 }, radius: 46, height: 13 },
  { id: 'hill_b', position: { x: 62, z: -86 }, radius: 54, height: 16 },
  { id: 'hill_c', position: { x: -96, z: 54 }, radius: 62, height: 18 },
  { id: 'hill_d', position: { x: 84, z: 46 }, radius: 50, height: 12 },
];
