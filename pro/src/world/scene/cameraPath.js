import { ESTABLISHING_DISTANCE, frameAt } from '../data/frames';
import { zoneById } from '../data/zones';

export const CAMERA_TOUR = [
  'entrance',
  'leadership_bay',
  'engineering_row',
  'creative_corner',
  'communications_desk',
  'research_lab',
  'cofounder_station',
  'pantry',
  'campfire_lounge',
];

export const ESTABLISHING_VIEW = {
  id: 'establishing',
  zoneId: null,
  ...frameAt([0, 0, 0], { viewHeight: 30, distance: ESTABLISHING_DISTANCE }),
};

export const cameraPath = [
  ESTABLISHING_VIEW,
  ...CAMERA_TOUR.map((zoneId, index) => {
    const zone = zoneById.get(zoneId);
    const turn = {
      entrance: null,
      leadership_bay: null,
      engineering_row: 'right',
      creative_corner: null,
      communications_desk: 'left',
      research_lab: null,
      cofounder_station: 'right',
      pantry: null,
      campfire_lounge: 'left',
    }[zoneId];

    return {
      id: zoneId,
      zoneId,
      ...zone.camera,
      allowBacktrack: turn !== null,
      turn,
      index,
    };
  }),
];

export const easeInOut = (value) =>
  value < 0.5 ? 2 * value * value : 1 - (-2 * value + 2) ** 2 / 2;

export function sampleCameraPath(progress) {
  const clamped = Math.min(Math.max(progress, 0), 1);
  const segments = cameraPath.length - 1;
  const scaled = clamped * segments;
  const index = Math.min(Math.floor(scaled), segments - 1);
  const local = easeInOut(scaled - index);
  const from = cameraPath[index];
  const to = cameraPath[index + 1];

  return {
    index,
    progress: clamped,
    position: [
      from.position[0] + (to.position[0] - from.position[0]) * local,
      from.position[1] + (to.position[1] - from.position[1]) * local,
      from.position[2] + (to.position[2] - from.position[2]) * local,
    ],
    target: [
      from.target[0] + (to.target[0] - from.target[0]) * local,
      from.target[1] + (to.target[1] - from.target[1]) * local,
      from.target[2] + (to.target[2] - from.target[2]) * local,
    ],
    viewHeight: from.viewHeight + (to.viewHeight - from.viewHeight) * local,
    zoneId: to.zoneId,
  };
}
