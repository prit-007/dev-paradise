import { test, expect } from '@playwright/test';
import { waitForScene } from './helpers';

test.describe('World route characters', () => {
  test('mounts the seven characters at their stations and plays the first clip', async ({ page }) => {
    const errors: string[] = [];

    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto('/world');
    await waitForScene(page);

    await page.waitForFunction(() => (window.__world?.characters?.length ?? 0) === 7, undefined, {
      timeout: 90_000,
    });

    const characters = await page.evaluate(() => window.__world.characters);

    expect(characters).toHaveLength(7);
    for (const character of characters) {
      expect(character.station).toBeTruthy();
      expect(character.state).toBeTruthy();
      expect(character.clip).toBeTruthy();
      expect(character.position).toHaveLength(3);
    }

    expect(errors).toEqual([]);
  });
});
