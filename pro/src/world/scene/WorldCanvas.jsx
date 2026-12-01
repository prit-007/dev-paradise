import { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import CameraRig from './CameraRig';
import Office from './Office';
import Campus from './Campus';
import Decor from './Decor';
import AmbientLayer from './AmbientLayer';
import DayFog from './DayFog';
import HoverCatcher from './HoverCatcher';
import DebugOverlay from './DebugOverlay';
import LabelProjector from './LabelProjector';
import { useQueryFlag, useQueryValue, useScrollProgress } from './useScrollProgress';
import { useFrameTimeProbe } from './useFrameTimeProbe';
import { isBandId, useDayCycle } from './useDayCycle';
import { useReducedMotion } from './useReducedMotion';
import { cameraPath } from './cameraPath';
import { zones } from '../data/zones';
import { stations } from '../data/stations';
import Character from './Character';
import { decorForZone } from '../data/decor';
import {
  CORRIDOR,
  DECK_PASSAGE,
  GLASS_PARTITIONS,
  PARTITIONS,
  SLIDING_DOORS,
  WALL_GAPS,
  WALL_SEGMENTS,
} from '../data/building';
import { ACCENT_COLORS, FLOOR_FINISHES, FLOOR_MATERIALS } from '../data/palette';
import { CAMPUS, LAWN } from '../data/campus';
import { setLabelMode } from '../ui/labelStore';
import { useSceneState } from '../ui/sceneStore';

function SceneHandle() {
  const { scene } = useThree();

  useEffect(() => {
    if (window.__world) {
      window.__world.scene = scene;
    }
  }, [scene]);

  return null;
}

export default function WorldCanvas() {
  const progress = useScrollProgress();
  const showDebug = useQueryFlag('debug');
  const lightMode = useQueryValue('light', 'both');
  const labelMode = useQueryValue('labels', 'hover');
  const bandOverride = useQueryValue('band', null);
  const { reducedMotion } = useSceneState();
  const { band, params } = useDayCycle(isBandId(bandOverride) ? bandOverride : null);

  useFrameTimeProbe();
  useReducedMotion();

  useEffect(() => {
    setLabelMode(labelMode === 'all' ? 'all' : 'hover');
  }, [labelMode]);

  useEffect(() => {
    window.__world = {
      zones: zones.map((zone) => zone.id),
      stations: stations.map((station) => station.id),
      path: cameraPath.map((waypoint) => waypoint.id),
      debug: showDebug,
      lightMode,
      labelMode,
      band,
      building: {
        gaps: WALL_GAPS.map((gap) => gap.id),
        walls: WALL_SEGMENTS.map((segment) => segment.id),
        glass: GLASS_PARTITIONS.map((partition) => partition.zone),
        partitions: PARTITIONS.map((partition) => partition.id),
        slides: SLIDING_DOORS.map((door) => door.id),
        corridor: CORRIDOR.bounds,
        passage: DECK_PASSAGE.bounds,
      },
      decor: zones.flatMap((zone) => decorForZone(zone.id).map((item) => item.id)),
      floorMaterials: Object.keys(FLOOR_MATERIALS),
      floorFinishes: FLOOR_FINISHES,
      accents: Object.values(ACCENT_COLORS),
      ground: {
        mesh: 'lawn',
        width: LAWN.width,
        depth: LAWN.depth,
        lot: { width: CAMPUS.width, depth: CAMPUS.depth },
      },
      camera: null,
    };

    return () => {
      delete window.__world;
    };
  }, [showDebug, lightMode, labelMode, band]);

  return (
    <Canvas
      dpr={[1, 2]}
      orthographic
      shadows
      camera={{ position: [18, 24, 18], zoom: 0.72, near: 0.1, far: 900 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <SceneHandle />
      <DayFog params={params} />
      <CameraRig progressRef={progress} driftEnabled={!reducedMotion} />
      <Suspense fallback={null}>
        <Office showCeiling={showDebug} lightMode={lightMode} day={params} />
        <Campus day={params} />
        <Decor band={band} />
        <group name="characters">
          {stations
            .filter((station) => station.occupant)
            .map((station) => (
              <Character key={station.id} station={station} />
            ))}
        </group>
        <AmbientLayer reducedMotion={reducedMotion} />
      </Suspense>
      <HoverCatcher />
      <LabelProjector />
      <DebugOverlay visible={showDebug} />
    </Canvas>
  );
}
