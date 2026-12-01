import { test, expect } from '@playwright/test';
import { waitForScene } from './helpers';

test.describe('World route revision', () => {
  test('labels every zone with an upright HTML overlay that does not overlap', async ({ page }) => {
    await page.goto('/world?labels=all');
    await waitForScene(page);
    await page.waitForFunction(() => (window.__world?.camera?.zoom ?? 0) > 10);
    await page.waitForTimeout(500);

    const labels = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-testid^="zone-label-"]')).map((node) => {
        const rect = node.getBoundingClientRect();
        return {
          zone: (node.getAttribute('data-testid') ?? '').replace('zone-label-', ''),
          text: node.textContent ?? '',
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
        };
      })
    );

    expect(labels).toHaveLength(11);

    for (const label of labels) {
      expect(label.text.length).toBeGreaterThan(0);
      expect(label.width).toBeGreaterThan(0);
      expect(label.height).toBeGreaterThan(0);
    }

    for (let i = 0; i < labels.length; i += 1) {
      for (let j = i + 1; j < labels.length; j += 1) {
        const a = labels[i];
        const b = labels[j];
        const overlaps =
          a.x < b.x + b.width &&
          b.x < a.x + a.width &&
          a.y < b.y + b.height &&
          b.y < a.y + a.height;

        expect(overlaps, `${a.zone} overlaps ${b.zone}`).toBe(false);
      }
    }
  });

  test('leaves exactly one gap in the perimeter and glass only in two bays', async ({ page }) => {
    await page.goto('/world');
    await waitForScene(page);

    const building = await page.evaluate(() => window.__world.building);

    expect(building.gaps).toEqual(['entrance']);
    expect(building.glass.sort()).toEqual(['leadership_bay', 'server_bay']);
  });
});
