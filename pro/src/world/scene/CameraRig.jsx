import PropTypes from 'prop-types';
import { useFrame, useThree } from '@react-three/fiber';
import { sampleCameraPath } from './cameraPath';

export default function CameraRig({ progressRef }) {
  const { camera, size, gl } = useThree();

  useFrame(() => {
    const sample = sampleCameraPath(progressRef.current);
    const zoom = size.height / sample.viewHeight;

    camera.position.set(sample.position[0], sample.position[1], sample.position[2]);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    camera.lookAt(sample.target[0], sample.target[1], sample.target[2]);

    if (typeof window !== 'undefined' && window.__world) {
      window.__world.render = {
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
      };
      window.__world.camera = {
        progress: sample.progress,
        index: sample.index,
        position: sample.position,
        target: sample.target,
        zoom,
        viewHeight: sample.viewHeight,
        zoneId: sample.zoneId,
      };
    }
  });

  return null;
}

CameraRig.propTypes = {
  progressRef: PropTypes.shape({ current: PropTypes.number }).isRequired,
};
