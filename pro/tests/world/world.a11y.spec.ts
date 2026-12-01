import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('World route accessibility', () => {
  test('@a11y has no serious or critical axe violations', async ({ page }) => {
    await page.goto('/world');
    await expect(page.locator('canvas')).toBeVisible({ timeout: 60_000 });

    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical'
    );

    expect(blocking).toEqual([]);
  });
});
