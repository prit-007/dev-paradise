export const SIZE_BUDGETS = {
  initialDownloadBytes: 3 * 1024 * 1024,
  fullSceneBytes: 12 * 1024 * 1024,
};

export const PERFORMANCE_BUDGETS = {
  desktopAverageFps: 60,
  desktopMaxFrameMs: 33,
  mobileAverageFps: 30,
  desktopCharacterLimit: 7,
  mobileCharacterLimit: 5,
  backgroundVisitorLimit: 0,
};

export const TEXTURE_BUDGETS = {
  characterMaxPx: 1024,
  environmentMaxPx: 2048,
};

export const DEVICE_TIERS = ['high', 'medium', 'low'];

export const POSTPROCESSING_TIERS = {
  high: { selectiveBloom: true, tiltShiftDof: true },
  medium: { selectiveBloom: false, tiltShiftDof: false },
  low: { selectiveBloom: false, tiltShiftDof: false },
};
