import { test, expect } from '@playwright/test';
import { ESTABLISHING_VIEW, cameraPath, sampleCameraPath } from '../../src/world/scene/cameraPath';
import { scrollToProgress, waitForScene } from './helpers';

const segmentLength = (from: number[], to: number[]) =>
  Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);

const longestSegment = cameraPath.slice(1).reduce(
  (longest, waypoint, index) =>
    Math.max(longest, segmentLength(cameraPath[index].position, waypoint.position)),
  0
);

test.describe('World route layout', () => {
  test('renders all eleven zones and eight stations', async ({ page }) => {
    await page.goto('/world');
    await waitForScene(page);

    const counts = await page.evaluate(() => ({
      zones: window.__world.zones.length,
      stations: window.__world.stations.filter((id: string) => id !== 'campfire').length,
      total: window.__world.stations.length,
      decor: window.__world.decor.length,
    }));

    expect(counts.zones).toBe(11);
    expect(counts.stations).toBe(7);
    expect(counts.total).toBe(8);
    expect(counts.decor).toBeGreaterThanOrEqual(44);
  });

  test('starts at the establishing view and ends at the campfire deck', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/world');
    await waitForScene(page);

    const path = await page.evaluate(() => window.__world.path);
    expect(path[0]).toBe('establishing');
    expect(path[path.length - 1]).toBe('campfire_lounge');

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForFunction(() => window.__world.camera?.progress === 0);

    const start = await page.evaluate(() => window.__world.camera);
    expect(start.position[0]).toBeCloseTo(ESTABLISHING_VIEW.position[0], 3);
    expect(start.position[1]).toBeCloseTo(ESTABLISHING_VIEW.position[1], 3);
    expect(start.position[2]).toBeCloseTo(ESTABLISHING_VIEW.position[2], 3);
    expect(start.zoom).toBeGreaterThan(0);

    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight - window.innerHeight)
    );
    await page.waitForFunction(() => window.__world.camera?.progress === 1);

    const end = await page.evaluate(() => window.__world.camera);
    expect(end.zoneId).toBe('campfire_lounge');
    expect(end.zoom).toBeGreaterThan(start.zoom);
    expect(end.viewHeight).toBeLessThan(start.viewHeight);
  });

  test('moves the camera through every zone framing without a jump', async ({ page }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/world');
    await waitForScene(page);

    const max = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight
    );

    const samples = [];
    for (let step = 0; step <= 20; step += 1) {
      const target = (max * step) / 20;
      await page.evaluate((y) => window.scrollTo(0, y), target);
      await page.waitForFunction(
        (progress) => Math.abs(window.__world.camera.progress - progress) < 0.002,
        target / max
      );
      samples.push({
        progress: step / 20,
        position: await page.evaluate(() => window.__world.camera.position.slice()),
      });
    }

    for (const sample of samples) {
      const expected = sampleCameraPath(sample.progress);
      const drift = segmentLength(sample.position, expected.position);
      expect(drift, `the camera drifted off the path at ${sample.progress}`).toBeLessThan(0.05);
    }

    for (let i = 1; i < samples.length; i += 1) {
      const distance = segmentLength(samples[i - 1].position, samples[i].position);
      expect(
        distance,
        `the camera jumped between samples ${i - 1} and ${i}`
      ).toBeLessThan(longestSegment);
    }
  });

  test('drives the camera path with the wheel, touch, and keyboard', async ({ page }) => {
    await page.goto('/world');
    await waitForScene(page);

    await page.mouse.move(640, 360);
    await page.mouse.wheel(0, 900);
    await page.waitForFunction(() => window.__world.camera.progress > 0.01);
    const wheelProgress = await page.evaluate(() => window.__world.camera.progress);
    expect(wheelProgress).toBeGreaterThan(0.01);

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForFunction(() => window.__world.camera.progress === 0);

    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setTouchEmulationEnabled', {
      enabled: true,
      maxTouchPoints: 1,
    });
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 640, y: 600 }],
    });
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: 640, y: 200 }],
    });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await client.detach();

    await page.waitForFunction(() => window.__world.camera.progress > 0.01);
    const touchProgress = await page.evaluate(() => window.__world.camera.progress);
    expect(touchProgress).toBeGreaterThan(0.01);

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForFunction(() => window.__world.camera.progress === 0);

    await page.locator('body').press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction(() => window.__world.camera.progress > 0);
    const keyboardProgress = await page.evaluate(() => window.__world.camera.progress);
    expect(keyboardProgress).toBeGreaterThan(0);
  });

  test('draws the debug overlay only behind the query flag', async ({ page }) => {
    await page.goto('/world');
    await page.waitForFunction(() => Boolean(window.__world));
    await expect(page.locator('canvas')).toBeVisible();

    const withoutFlag = await page.evaluate(() => Boolean(window.__world?.debug));
    expect(withoutFlag).toBe(false);

    await page.goto('/world?debug=1');
    await page.waitForFunction(() => Boolean(window.__world?.debug));

    const withFlag = await page.evaluate(() => window.__world.debug);
    expect(withFlag).toBe(true);
  });
});
