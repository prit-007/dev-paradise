import { useSyncExternalStore } from 'react';

const listeners = new Set();

let state = {
  fastCycle: false,
  paused: false,
  audioEnabled: false,
  cameraZone: 'entrance',
  activeActivity: null,
  reducedMotion: false,
  bandOverride: null,
  hoveredCharacter: null,
  selectedCharacter: null,
  activeModal: null,
  virtualNow: Date.now(),
  loadProgress: 0,
  loadLoaded: 0,
  loadTotal: 0,
  sceneReady: false,
  deviceTier: 'medium',
  isMobile: false,
  staticView: false,
  webglAvailable: true,
  loadOrder: [],
};

const emit = () => {
  for (const listener of listeners) {
    listener(state);
  }
};

export const getSceneState = () => state;

export const subscribeScene = (listener) => {
  listeners.add(listener);
  listener(state);

  return () => {
    listeners.delete(listener);
  };
};

export const updateScene = (patch) => {
  state = { ...state, ...patch };
  emit();
};

export const useSceneState = () =>
  useSyncExternalStore(subscribeScene, getSceneState, getSceneState);
