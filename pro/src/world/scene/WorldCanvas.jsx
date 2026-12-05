import PropTypes from 'prop-types';
import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { DefaultLoadingManager } from 'three';
import CameraRig from './CameraRig';
import Office from './Office';
import Campus from './Campus';
import Decor from './Decor';
import AmbientLayer from './AmbientLayer';
import DayFog from './DayFog';
import HoverCatcher from './HoverCatcher';
import DebugOverlay from './DebugOverlay';
import LabelProjector from './LabelProjector';
import PostProcessing from './PostProcessing';
import { useQueryFlag, useQueryValue, useScrollProgress } from './useScrollProgress';
import { useFrameTimeProbe } from './useFrameTimeProbe';
import { isBandId, useDayCycle } from './useDayCycle';
import { useReducedMotion } from './useReducedMotion';
import { cameraPath } from './cameraPath';
import { zones } from '../data/zones';
import { stations } from '../data/stations';
import { tierCapabilities } from '../data/deviceTier';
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
import { getSceneState, updateScene, useSceneState } from '../ui/sceneStore';

function SceneHandle() {
  const { scene, camera, gl } = useThree();

  useEffect(() => {
    if (window.__world) {
      window.__world.scene = scene;
      window.__world.cameraObject = camera;
      window.__world.renderer = gl;
    }
    return () => {
      if (window.__world) {
        delete window.__world.cameraObject;
        delete window.__world.renderer;
      }
    };
  }, [scene, camera, gl]);

  return null;
}

function SceneReadySignal({ allStagesMounted }) {
  const signaledRef = useRef(false);

  useFrame(({ gl, scene, camera }) => {
    if (signaledRef.current || !allStagesMounted) {
      return;
    }
    signaledRef.current = true;
    try {
      gl.compile(scene, camera);
    } catch {
      // Ignore compile errors on fallback renderers
    }
    updateScene({ loadProgress: 100, sceneReady: true });
  });

  return null;
}

SceneReadySignal.propTypes = {
  allStagesMounted: PropTypes.bool.isRequired,
};

const LOAD_SEQUENCE = ['shell', 'stations', 'characters', 'ambient'];

export default function WorldCanvas() {
  const progress = useScrollProgress();
  const showDebug = useQueryFlag('debug');
  const lightMode = useQueryValue('light', 'both');
  const labelMode = useQueryValue('labels', 'hover');
  const bandOverrideQuery = useQueryValue('band', null);
  const tierOverrideQuery = useQueryValue('tier', null);
  const { reducedMotion, bandOverride, deviceTier, isMobile } = useSceneState();
  const effectiveBand = bandOverride ?? (isBandId(bandOverrideQuery) ? bandOverrideQuery : null);
  const { band, params } = useDayCycle(effectiveBand);
  const capabilities = tierCapabilities(deviceTier, isMobile);
  const [loadStage, setLoadStage] = useState(0);

  useFrameTimeProbe(tierOverrideQuery);
  useReducedMotion();

  useEffect(() => {
    const order = LOAD_SEQUENCE.slice(0, loadStage + 1);
    updateScene({ loadOrder: order });
    if (window.__world) {
      window.__world.loadOrder = order;
    }
    if (loadStage >= LOAD_SEQUENCE.length - 1) {
      return undefined;
    }
    const id = requestAnimationFrame(() => {
      setLoadStage((stage) => Math.min(LOAD_SEQUENCE.length - 1, stage + 1));
    });
    return () => cancelAnimationFrame(id);
  }, [loadStage]);

  useEffect(() => {
    updateScene({ loadProgress: 0, loadLoaded: 0, loadTotal: 0, sceneReady: false });

    const prevStart = DefaultLoadingManager.onStart;
    const prevProgress = DefaultLoadingManager.onProgress;
    const prevLoad = DefaultLoadingManager.onLoad;

    DefaultLoadingManager.onStart = (_, loaded, total) => {
      const pct = total > 0 ? Math.min(90, Math.round((loaded / total) * 90)) : 5;
      queueMicrotask(() => {
        const prev = getSceneState();
        updateScene({
          loadProgress: Math.max(prev.loadProgress, pct),
          loadLoaded: Math.max(prev.loadLoaded, loaded),
          loadTotal: Math.max(prev.loadTotal, total),
        });
      });
      prevStart?.(_, loaded, total);
    };

    DefaultLoadingManager.onProgress = (_, loaded, total) => {
      const pct = total > 0 ? Math.min(92, Math.round((loaded / total) * 92)) : 50;
      queueMicrotask(() => {
        const prev = getSceneState();
        updateScene({
          loadProgress: Math.max(prev.loadProgress, pct),
          loadLoaded: Math.max(prev.loadLoaded, loaded),
          loadTotal: Math.max(prev.loadTotal, total),
        });
      });
      prevProgress?.(_, loaded, total);
    };

    DefaultLoadingManager.onLoad = () => {
      queueMicrotask(() => {
        const prev = getSceneState();
        updateScene({
          loadProgress: Math.max(prev.loadProgress, 95),
          loadLoaded: Math.max(prev.loadLoaded, prev.loadTotal),
        });
      });
      prevLoad?.();
    };

    return () => {
      DefaultLoadingManager.onStart = prevStart;
      DefaultLoadingManager.onProgress = prevProgress;
      DefaultLoadingManager.onLoad = prevLoad;
    };
  }, []);

  useEffect(() => {
    setLabelMode(labelMode === 'all' ? 'all' : 'hover');
  }, [labelMode]);

  useEffect(() => () => {
    delete window.__world;
  }, []);

  useEffect(() => {
    window.__world = {
      ...(window.__world ?? {}),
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
      camera: window.__world?.camera ?? null,
      tier: deviceTier,
      postprocessing: capabilities.postprocessing,
      characterLimit: capabilities.characterLimit,
      loadOrder: LOAD_SEQUENCE.slice(0, loadStage + 1),
    };
  }, [
    showDebug,
    lightMode,
    labelMode,
    band,
    deviceTier,
    capabilities.postprocessing,
    capabilities.characterLimit,
    loadStage,
  ]);

  return (
    <Canvas
      dpr={capabilities.dpr}
      orthographic
      shadows={capabilities.shadows}
      camera={{ position: [18, 24, 18], zoom: 0.72, near: 0.1, far: 900 }}
      gl={{
        antialias: deviceTier !== 'low',
        powerPreference: deviceTier === 'low' ? 'low-power' : 'high-performance',
      }}
    >
      <SceneHandle />
      <DayFog params={params} />
      <CameraRig progressRef={progress} driftEnabled={!reducedMotion} />
      <Suspense fallback={null}>
        <SceneReadySignal allStagesMounted={loadStage >= LOAD_SEQUENCE.length - 1} />
        <Office showCeiling={showDebug} lightMode={lightMode} day={params} />
        <Campus day={params} />
        {loadStage >= 1 ? <Decor band={band} /> : null}
        {loadStage >= 2 ? (
          <group name="characters">
            {stations
              .filter((station) => station.occupant)
              .slice(0, capabilities.characterLimit)
              .map((station) => (
                <Character key={station.id} station={station} />
              ))}
          </group>
        ) : null}
        {loadStage >= 3 ? <AmbientLayer reducedMotion={reducedMotion} /> : null}
        <PostProcessing tier={deviceTier} reducedMotion={reducedMotion} />
      </Suspense>
      <HoverCatcher />
      <LabelProjector />
      <DebugOverlay visible={showDebug} />
    </Canvas>
  );
}
