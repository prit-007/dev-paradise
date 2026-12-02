import { test, expect } from '@playwright/test';

test.describe('World route scene smoke', () => {
  test('renders a canvas element', async ({ page }) => {
    await page.goto('/world');
    await expect(page.locator('canvas')).toBeVisible({ timeout: 60_000 });
  });

  test('logs no console errors', async ({ page }) => {
    const errors: string[] = [];

    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto('/world');
    await expect(page.locator('canvas')).toBeVisible({ timeout: 60_000 });

    expect(errors).toEqual([]);
  });
});
