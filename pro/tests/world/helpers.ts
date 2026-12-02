import { expect, type Page } from '@playwright/test';

export const waitForScene = async (page: Page) => {
  await page.waitForFunction(() => Boolean(window.__world?.path?.length));
  await page.waitForFunction(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) {
      return false;
    }
    const rect = canvas.getBoundingClientRect();
    return rect.width === window.innerWidth && rect.height === window.innerHeight;
  });
  await expect(page.locator('canvas')).toBeVisible();
};

export const scrollToProgress = async (page: Page, progress: number) => {
  await page.evaluate((value) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, max * value);
  }, progress);
  await page.waitForFunction(
    (value) => Math.abs(window.__world.camera.progress - value) < 0.002,
    progress
  );
};
