import { test, expect } from '@playwright/test';
import manifest from '../../src/world/assets/manifest.json' assert { type: 'json' };

test.describe('Phase 7 credits page and footer feature flag', () => {
  test('renders every manifest asset on /world/credits and keeps footer flag off by default', async ({
    page,
  }) => {
    await page.goto('/');
    const footerWorldLink = page.locator('footer a[href="/world"]');
    await expect(footerWorldLink).toHaveCount(0);

    await page.goto('/world/credits');
    const credits = page.getByTestId('world-credits-page');
    await expect(credits).toBeVisible();
    await expect(credits.locator('tbody tr')).toHaveCount(manifest.assets.length);

    // Hard refresh and SPA ?path= fallback both resolve /world/credits cleanly
    await page.reload();
    await expect(page.getByTestId('world-credits-page')).toBeVisible();
    await page.goto('/?path=%2Fworld%2Fcredits');
    await expect(page.getByTestId('world-credits-page')).toBeVisible();
  });

  test('keeps mobile hamburger menu open after toggling', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const menuBtn = page.getByRole('button', { name: 'Open main menu' });
    await menuBtn.click();
    const mobileNav = page.getByRole('navigation', { name: 'Mobile Navigation' });
    await expect(mobileNav).toBeVisible();
    await page.waitForTimeout(450);
    await expect(mobileNav).toBeVisible();
    await expect(mobileNav.getByRole('link', { name: '3D Office' })).toBeVisible();
  });
});
