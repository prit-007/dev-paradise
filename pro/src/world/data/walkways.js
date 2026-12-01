export const MIN_WALKWAY_WIDTH = 1.8;

export const walkways = [
  {
    id: 'corridor_spine',
    label: 'Central corridor',
    from: { x: -11.6, z: 0 },
    to: { x: 11.6, z: 0 },
    width: 3.4,
  },
  {
    id: 'deck_passage',
    label: 'Deck passage',
    from: { x: 10.55, z: -1.7 },
    to: { x: 10.55, z: -7.8 },
    width: 2.4,
  },
  {
    id: 'entrance_link',
    label: 'Entrance link',
    from: { x: -5.2, z: 1.7 },
    to: { x: -5.2, z: 7.8 },
    width: 2,
  },
  {
    id: 'campfire_link',
    label: 'Campfire link',
    from: { x: 10.55, z: -8 },
    to: { x: 10.55, z: -12 },
    width: 2.4,
  },
];

export const walkwayLength = (walkway) =>
  Math.hypot(walkway.to.x - walkway.from.x, walkway.to.z - walkway.from.z);
