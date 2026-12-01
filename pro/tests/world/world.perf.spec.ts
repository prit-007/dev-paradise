import { test, expect } from '@playwright/test';
import { waitForScene } from './helpers';

const SOFTWARE_RENDER_FRAME_MS = 500;

const BLOCKOUT_DRAW_CALLS = 120;

const BLOCKOUT_TRIANGLES = 50000;

test.describe('World route performance', () => {
  test('records the frame time of the blockout scene', async ({ page }) => {
    await page.goto('/world');
    await waitForScene(page);

    await page.waitForFunction(() => (window.__world?.perf?.frames ?? 0) >= 60, undefined, {
      timeout: 60_000,
    });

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

    expect(perf.frames).toBeGreaterThanOrEqual(60);
    expect(perf.averageFrameMs).toBeLessThan(SOFTWARE_RENDER_FRAME_MS);
    expect(render.calls).toBeLessThan(BLOCKOUT_DRAW_CALLS);
    expect(render.triangles).toBeLessThan(BLOCKOUT_TRIANGLES);
  });
});
