export const CAMERA_ELEVATION = (40 * Math.PI) / 180;

export const CAMERA_ELEVATION_RANGE = [(35 * Math.PI) / 180, (45 * Math.PI) / 180];

export const CAMERA_DISTANCE = 26;

export const ESTABLISHING_DISTANCE = 36;

export function frameAt(target, { viewHeight = 13, distance = CAMERA_DISTANCE } = {}) {
  const ground = distance * Math.cos(CAMERA_ELEVATION);
  const offset = ground / Math.SQRT2;
  const height = distance * Math.sin(CAMERA_ELEVATION);

  return {
    position: [target[0] + offset, target[1] + height, target[2] + offset],
    target: [...target],
    viewHeight,
  };
}
