import { test, expect } from '@playwright/test';
import { waitForScene } from './helpers';

test.describe('Phase 6 tiers, load order, and static fallback', () => {
  test('emits shell, stations, characters, ambient load order and toggles static view', async ({
    page,
  }) => {
    await page.goto('/world?tier=low');
    await waitForScene(page);

    const state = await page.evaluate(() => ({
      loadOrder: window.__world?.loadOrder,
      tier: window.__world?.tier,
      postprocessing: window.__world?.postprocessing,
    }));

    expect(state.loadOrder).toEqual(['shell', 'stations', 'characters', 'ambient']);
    expect(state.tier).toBe('low');
    expect(state.postprocessing).toEqual({ selectiveBloom: false, tiltShiftDof: false });

    await page.getByTestId('toggle-static-view').click();
    await expect(page.getByTestId('static-poster')).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(0);

    await page.getByTestId('resume-3d-view').click();
    await expect(page.locator('canvas')).toHaveCount(1);
  });

  test('renders static poster with all seven team links when WebGL is disabled', async ({
    page,
  }) => {
    await page.goto('/world?webgl=off');
    const poster = page.getByTestId('static-poster');
    await expect(poster).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(poster.locator('a[href^="/team/"]')).toHaveCount(7);
  });

  test('caps mounted characters at 5 on mobile viewports', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/world?tier=medium');
    await waitForScene(page);

    const mobileState = await page.evaluate(() => ({
      characterLimit: window.__world?.characterLimit,
      postprocessing: window.__world?.postprocessing,
    }));

    expect(mobileState.characterLimit).toBe(5);
    expect(mobileState.postprocessing).toEqual({ selectiveBloom: false, tiltShiftDof: false });
  });
});
