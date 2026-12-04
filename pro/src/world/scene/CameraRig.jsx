import PropTypes from 'prop-types';
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { sampleCameraPath } from './cameraPath';
import { stations } from '../data/stations';
import { updateScene, useSceneState } from '../ui/sceneStore';

export const DRIFT_AMPLITUDE = (2 * Math.PI) / 180;
export const DRIFT_PERIOD = 60;

export default function CameraRig({ progressRef, driftEnabled = true }) {
  const { camera, size, gl } = useThree();
  const { selectedCharacter, reducedMotion } = useSceneState();
  const focusAlphaRef = useRef(0);
  const lastZoneRef = useRef(null);

  useFrame((state, delta) => {
    const sample = sampleCameraPath(progressRef.current);
    const selectedStation = selectedCharacter
      ? stations.find((station) => station.occupant === selectedCharacter) ?? null
      : null;

    if (selectedStation) {
      focusAlphaRef.current = reducedMotion
        ? 1
        : Math.min(1, focusAlphaRef.current + Math.min(delta, 0.1) / 0.6);
    } else {
      focusAlphaRef.current = reducedMotion
        ? 0
        : Math.max(0, focusAlphaRef.current - Math.min(delta, 0.1) / 0.8);
    }

    const alpha = focusAlphaRef.current;
    const targetViewHeight = selectedStation
      ? sample.viewHeight + (9 - sample.viewHeight) * alpha
      : sample.viewHeight;
    const zoom = size.height / targetViewHeight;

    const drift = driftEnabled
      ? Math.sin((state.clock.elapsedTime / DRIFT_PERIOD) * Math.PI * 2) * DRIFT_AMPLITUDE
      : 0;

    const offsetX = sample.position[0] - sample.target[0];
    const offsetZ = sample.position[2] - sample.target[2];
    const cos = Math.cos(drift);
    const sin = Math.sin(drift);

    const baseTarget = sample.target;
    const focusTarget = selectedStation
      ? [selectedStation.position.x, 0.9, selectedStation.position.z]
      : baseTarget;
    const lookX = baseTarget[0] + (focusTarget[0] - baseTarget[0]) * alpha;
    const lookY = baseTarget[1] + (focusTarget[1] - baseTarget[1]) * alpha;
    const lookZ = baseTarget[2] + (focusTarget[2] - baseTarget[2]) * alpha;

    const position = [
      lookX + offsetX * cos - offsetZ * sin,
      sample.position[1],
      lookZ + offsetX * sin + offsetZ * cos,
    ];

    camera.position.set(position[0], position[1], position[2]);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    camera.lookAt(lookX, lookY, lookZ);

    if (sample.zoneId && sample.zoneId !== lastZoneRef.current) {
      lastZoneRef.current = sample.zoneId;
      updateScene({ cameraZone: sample.zoneId === 'establishing' ? 'entrance' : sample.zoneId });
    }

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
