import { Canvas } from '@react-three/fiber';
import { useEffect } from 'react';
import CameraRig from './CameraRig';
import Office from './Office';
import Blockout from './Blockout';
import DebugOverlay from './DebugOverlay';
import { useQueryFlag, useQueryValue, useScrollProgress } from './useScrollProgress';
import { useFrameTimeProbe } from './useFrameTimeProbe';
import { cameraPath } from './cameraPath';
import { zones } from '../data/zones';
import { stations } from '../data/stations';

export default function WorldCanvas() {
  const progress = useScrollProgress();
  const showDebug = useQueryFlag('debug');
  const lightMode = useQueryValue('light', 'both');
  useFrameTimeProbe();

  useEffect(() => {
    window.__world = {
      zones: zones.map((zone) => zone.id),
      stations: stations.map((station) => station.id),
      path: cameraPath.map((waypoint) => waypoint.id),
      debug: showDebug,
      lightMode,
      camera: null,
    };

    return () => {
      delete window.__world;
    };
  }, [showDebug, lightMode]);

  return (
    <Canvas
      dpr={[1, 2]}
      orthographic
      shadows
      camera={{ position: [18, 24, 18], zoom: 0.72, near: 0.1, far: 220 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <CameraRig progressRef={progress} />
      <Office showCeiling={showDebug} lightMode={lightMode} />
      <Blockout baked={lightMode === 'baked'} />
      <DebugOverlay visible={showDebug} />
    </Canvas>
  );
}
