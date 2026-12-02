import {
  DEVICE_TIERS,
  PERFORMANCE_BUDGETS,
  POSTPROCESSING_TIERS,
} from './budgets';

export function isTierId(value) {
  return DEVICE_TIERS.includes(value);
}

export function selectDeviceTier({
  averageFrameMs = 0,
  isMobile = false,
  webglAvailable = true,
} = {}) {
  if (!webglAvailable || averageFrameMs > 25) {
    return 'low';
  }
  if (isMobile || averageFrameMs > 18) {
    return 'medium';
  }
  return 'high';
}

export function tierCapabilities(tier, isMobile = false) {
  const safeTier = isTierId(tier) ? tier : 'medium';
  const post = POSTPROCESSING_TIERS[safeTier] ?? POSTPROCESSING_TIERS.low;
  const characterLimit = isMobile
    ? PERFORMANCE_BUDGETS.mobileCharacterLimit
    : PERFORMANCE_BUDGETS.desktopCharacterLimit;

  return {
    tier: safeTier,
    characterLimit,
    postprocessing: {
      selectiveBloom: Boolean(post.selectiveBloom),
      tiltShiftDof: Boolean(post.tiltShiftDof),
    },
    ambientParticleScale: safeTier === 'high' ? 1 : safeTier === 'medium' ? 0.6 : 0.3,
  };
}

export function detectWebGLSupport() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return true;
  }
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
    return true;
  }
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}
