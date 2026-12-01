import PropTypes from 'prop-types';
import { useFrame, useThree } from '@react-three/fiber';
import { sampleCameraPath } from './cameraPath';

export const DRIFT_AMPLITUDE = (2 * Math.PI) / 180;
export const DRIFT_PERIOD = 60;

export default function CameraRig({ progressRef, driftEnabled = true }) {
  const { camera, size, gl } = useThree();

  useFrame((state) => {
    const sample = sampleCameraPath(progressRef.current);
    const zoom = size.height / sample.viewHeight;

    const drift = driftEnabled
      ? Math.sin((state.clock.elapsedTime / DRIFT_PERIOD) * Math.PI * 2) * DRIFT_AMPLITUDE
      : 0;

    const offsetX = sample.position[0] - sample.target[0];
    const offsetZ = sample.position[2] - sample.target[2];
    const cos = Math.cos(drift);
    const sin = Math.sin(drift);

    const position = [
      sample.target[0] + offsetX * cos - offsetZ * sin,
      sample.position[1],
      sample.target[2] + offsetX * sin + offsetZ * cos,
    ];

    camera.position.set(position[0], position[1], position[2]);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    camera.lookAt(sample.target[0], sample.target[1], sample.target[2]);

    if (typeof window !== 'undefined' && window.__world) {
      window.__world.render = {
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.memory ?? gl.info.memory.textures,
      };
      window.__world.camera = {
        progress: sample.progress,
        index: sample.index,
        position,
        target: sample.target,
        zoom,
        viewHeight: sample.viewHeight,
        zoneId: sample.zoneId,
        drift,
      };
    }
  });

  return null;
}

CameraRig.propTypes = {
  progressRef: PropTypes.shape({ current: PropTypes.number }).isRequired,
  driftEnabled: PropTypes.bool,
};
