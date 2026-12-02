import { test, expect } from '@playwright/test';
import { CAMERA_TOUR, cameraPath } from '../../src/world/scene/cameraPath';
import { scrollToProgress, waitForScene } from './helpers';

const SEGMENTS = cameraPath.length - 1;

const FRAMINGS = [
  { id: 'establishing', progress: 0 },
  ...CAMERA_TOUR.map((zoneId, index) => ({
    id: zoneId,
    progress: (index + 1) / SEGMENTS,
  })),
];

test.describe('World route visual regression', () => {
  test.describe.configure({ mode: 'serial' });

  for (const lightMode of ['baked', 'realtime']) {
    test(`@visual matches the approved lighting baseline in ${lightMode} mode`, async ({ page }) => {
      test.setTimeout(180_000);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/world?band=day&light=${lightMode}`);
      await waitForScene(page);
      await page.waitForFunction(
        () =>
          (window.__world?.characters?.length ?? 0) === 7 &&
          (window.__world?.render?.calls ?? 0) > 100,
        undefined,
        { timeout: 120_000 }
      );

      await expect(page.locator('canvas')).toHaveScreenshot(`world-light-${lightMode}.png`, {
        maxDiffPixelRatio: 0.05,
        animations: 'disabled',
        timeout: 120_000,
      });
    });
  }

  for (const framing of FRAMINGS) {
    test(`@visual matches the approved blockout baseline at ${framing.id}`, async ({ page }) => {
      test.setTimeout(180_000);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/world?band=day');
      await waitForScene(page);
      await page.waitForFunction(
        () =>
          (window.__world?.characters?.length ?? 0) === 7 &&
          (window.__world?.render?.calls ?? 0) > 100,
        undefined,
        { timeout: 120_000 }
      );
      await scrollToProgress(page, framing.progress);

      await expect(page.locator('canvas')).toHaveScreenshot(`world-${framing.id}.png`, {
        maxDiffPixelRatio: 0.05,
        animations: 'disabled',
        timeout: 120_000,
      });
    });
  }
});
