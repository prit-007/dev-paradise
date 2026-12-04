import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE_PATH = (process.env.VITE_BASE_PATH || '/dev-paradise/').replace(/\/$/, '');

test.describe('World route production build', () => {
  test('serves /world/credits on a direct load and hard refresh', async ({ page }) => {
    await page.goto(`${BASE_PATH}/world/credits`);
    const credits = page.getByTestId('world-credits-page');
    await expect(credits).toBeVisible({ timeout: 60_000 });

    await page.reload();
    await expect(credits).toBeVisible({ timeout: 60_000 });
  });

  test('serves /world on a direct load with no serious or critical axe violations', async ({
    page,
  }) => {
    await page.goto(`${BASE_PATH}/world`);
    await expect(page.locator('canvas')).toBeVisible({ timeout: 90_000 });
    await page.waitForFunction(() => Boolean(window.__world?.path?.length), null, {
      timeout: 90_000,
    });

    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical'
    );

    expect(blocking).toEqual([]);
  });
});
