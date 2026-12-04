import { describe, expect, it } from 'vitest';
import { selectDeviceTier, tierCapabilities } from '../../../src/world/data/deviceTier';
import { PERFORMANCE_BUDGETS, SIZE_BUDGETS } from '../../../src/world/data/budgets';

describe('Phase 6 device tiers and budgets', () => {
  it('returns low when the first 60 frames average above 25 ms', () => {
    expect(selectDeviceTier({ averageFrameMs: 26, isMobile: false, webglAvailable: true })).toBe(
      'low'
    );
  });

  it('returns low when WebGL is unavailable', () => {
    expect(selectDeviceTier({ averageFrameMs: 10, isMobile: false, webglAvailable: false })).toBe(
      'low'
    );
  });

  it('returns medium on mobile and high on fast desktop', () => {
    expect(selectDeviceTier({ averageFrameMs: 12, isMobile: true, webglAvailable: true })).toBe(
      'medium'
    );
    expect(selectDeviceTier({ averageFrameMs: 12, isMobile: false, webglAvailable: true })).toBe(
      'high'
    );
  });

  it('enables selective bloom and tilt-shift DOF only on the high tier', () => {
    expect(tierCapabilities('high', false).postprocessing).toEqual({
      selectiveBloom: true,
      tiltShiftDof: true,
    });
    expect(tierCapabilities('medium', false).postprocessing).toEqual({
      selectiveBloom: false,
      tiltShiftDof: false,
    });
    expect(tierCapabilities('low', false).postprocessing).toEqual({
      selectiveBloom: false,
      tiltShiftDof: false,
    });
  });

  it('caps characters at 7 on desktop, 5 on mobile, and 0 background visitors', () => {
    expect(tierCapabilities('high', false).characterLimit).toBe(
      PERFORMANCE_BUDGETS.desktopCharacterLimit
    );
    expect(tierCapabilities('high', false).dpr).toEqual([1, 2]);
    expect(tierCapabilities('high', false).shadows).toBe(true);
    expect(tierCapabilities('low', false).dpr).toEqual([1, 1]);
    expect(tierCapabilities('low', false).shadows).toBe(false);
    expect(tierCapabilities('medium', true).characterLimit).toBe(
      PERFORMANCE_BUDGETS.mobileCharacterLimit
    );
    expect(PERFORMANCE_BUDGETS.backgroundVisitorLimit).toBe(0);
    expect(SIZE_BUDGETS.initialDownloadBytes).toBe(3 * 1024 * 1024);
    expect(SIZE_BUDGETS.fullSceneBytes).toBe(12 * 1024 * 1024);
  });
});
