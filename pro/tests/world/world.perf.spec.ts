import { test, expect } from '@playwright/test';
import { waitForScene } from './helpers';

const SOFTWARE_RENDER_FRAME_MS = 500;

const CONTENT_DRAW_CALLS = 1200;

const CONTENT_TRIANGLES = 330000;

test.describe('World route performance', () => {
  test('records the frame time of the content scene', async ({ page }) => {
    test.setTimeout(240_000);

    await page.goto('/world');
    await waitForScene(page);

    await page.waitForFunction(
      () =>
        (window.__world?.perf?.frames ?? 0) >= 20 &&
        (window.__world?.render?.calls ?? 0) > 100,
      undefined,
      {
        timeout: 180_000,
      }
    );

    const perf = await page.evaluate(() => window.__world.perf);
    const render = await page.evaluate(() => window.__world.render);
    console.log(
      `frame time: average ${perf.averageFrameMs.toFixed(1)} ms, max ${perf.maxFrameMs.toFixed(
        1
      )} ms over ${perf.frames} frames (SwiftShader software renderer)`
    );

    console.log(
      `draw calls: ${render.calls}, triangles: ${render.triangles}, geometries: ${render.geometries}, textures: ${render.textures}`
    );

    expect(perf.frames).toBeGreaterThanOrEqual(20);
    expect(perf.averageFrameMs).toBeLessThan(SOFTWARE_RENDER_FRAME_MS);
    expect(render.calls).toBeLessThan(CONTENT_DRAW_CALLS);
    expect(render.triangles).toBeLessThan(CONTENT_TRIANGLES);
  });
});
