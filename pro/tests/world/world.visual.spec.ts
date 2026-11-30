import { test, expect } from '@playwright/test';

test.describe('World route visual regression', () => {
  test('@visual matches the approved stub baseline', async ({ page }) => {
    await page.goto('/world');
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();

    await expect(canvas).toHaveScreenshot('world-stub-canvas.png', {
      maxDiffPixelRatio: 0.05,
      animations: 'disabled',
    });
  });
});
