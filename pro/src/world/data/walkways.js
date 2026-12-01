export const MIN_WALKWAY_WIDTH = 1.6;

export const walkways = [
  {
    id: 'north_spine',
    label: 'North spine',
    from: { x: -16, z: -4.5 },
    to: { x: 16, z: -4.5 },
    width: 2,
  },
  {
    id: 'south_spine',
    label: 'South spine',
    from: { x: -16, z: 4.5 },
    to: { x: 16, z: 4.5 },
    width: 2,
  },
  {
    id: 'west_link',
    label: 'West link',
    from: { x: -6, z: -11 },
    to: { x: -6, z: 11 },
    width: 2,
  },
  {
    id: 'east_link',
    label: 'East link',
    from: { x: 2, z: -11 },
    to: { x: 2, z: 11 },
    width: 2,
  },
];

export const walkwayLength = (walkway) =>
  Math.hypot(walkway.to.x - walkway.from.x, walkway.to.z - walkway.from.z);
