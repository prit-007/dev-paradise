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
  });
});
