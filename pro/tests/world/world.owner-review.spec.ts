import { test, expect } from '@playwright/test';
import { waitForScene } from './helpers';

const waitForSceneGraph = async (page: import('@playwright/test').Page) => {
  await page.waitForFunction(
    () => {
      const scene = (window as never as { __world?: { scene?: any } }).__world?.scene;

      if (!scene) {
        return false;
      }

      let lawn = false;
      let meshes = 0;

      scene.traverse((node: any) => {
        if (!node.isMesh) {
          return;
        }

        meshes += 1;

        if (node.name === 'lawn') {
          lawn = true;
        }
      });

      return lawn && meshes > 150;
    },
    undefined,
    { timeout: 180_000 }
  );
};

test.describe('World route owner review', () => {
  test('renders no flat-black or unlit surface', async ({ page }) => {
    await page.goto('/world');
    await waitForScene(page);
    await waitForSceneGraph(page);

    const meshCount = await page.evaluate(() => {
      const scene = (window as never as { __world: { scene: any } }).__world.scene;
      let meshes = 0;

      scene.traverse((node: any) => {
        if (node.isMesh) {
          meshes += 1;
        }
      });

      return meshes;
    });

    expect(meshCount).toBeGreaterThan(150);

    const offenders = await page.evaluate(() => {
      const scene = (window as never as { __world: { scene: any } }).__world.scene;
      const found: string[] = [];

      scene.traverse((node: any) => {
        if (!node.isMesh || !node.material) {
          return;
        }

        const materials = Array.isArray(node.material) ? node.material : [node.material];

        for (const material of materials) {
          if (material.transparent && (material.opacity ?? 1) < 0.2) {
            continue;
          }

          if (material.map || material.alphaMap || material.emissiveMap) {
            continue;
          }

          const color = material.color;

          if (!color) {
            continue;
          }

          const luminance =
            0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;
          const emissive = material.emissive;
          const glow = emissive
            ? (0.2126 * emissive.r + 0.7152 * emissive.g + 0.0722 * emissive.b) *
              (material.emissiveIntensity ?? 1)
            : 0;

          if (luminance < 0.03 && glow < 0.02) {
            found.push(
              `${node.name || node.type}:${material.type}:${color.getHexString()}:${glow.toFixed(3)}`
            );
          }
        }
      });

      return found;
    });

    expect(offenders).toEqual([]);
  });

  test('shows only the header and the controls as text by default', async ({ page }) => {
    await page.goto('/world');
    await waitForScene(page);
    await page.getByTestId('world-loading-screen').waitFor({ state: 'detached', timeout: 60_000 }).catch(() => {});
    await page.waitForTimeout(1500);

    const texts = await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const found: string[] = [];
      let node = walker.nextNode();

      while (node) {
        const parent = node.parentElement;
        const value = (node.textContent ?? '').trim();

        if (value && parent) {
          const style = getComputedStyle(parent);
          const rect = parent.getBoundingClientRect();
          const allowed =
            parent.closest('header') ||
            parent.closest('[data-testid="world-controls"]') ||
            parent.closest('[data-testid="zone-labels"]') ||
            parent.closest('[data-testid="scroll-hint"]') ||
            parent.closest('[data-testid="bubble-overlay"]') ||
            parent.closest('[data-testid="accessible-roster"]');

          if (
            !allowed &&
            style.visibility !== 'hidden' &&
            style.display !== 'none' &&
            Number(style.opacity) > 0.05 &&
            rect.width > 0 &&
            rect.height > 0
          ) {
            found.push(`${parent.tagName}:${value.slice(0, 60)}`);
          }
        }

        node = walker.nextNode();
      }

      return found;
    });

    expect(texts).toEqual([]);
    await expect(page.getByRole('heading', { name: 'The office' })).toBeVisible();
    await expect(page.getByTestId('world-controls')).toBeVisible();
  });

  test('keeps the fire pit and the flame inside the deck bounds', async ({ page }) => {
    await page.goto('/world');
    await waitForScene(page);
    await waitForSceneGraph(page);

    const campfire = await page.evaluate(() => {
      const scene = (window as never as { __world: { scene: any } }).__world.scene;
      const result: { pit: number[] | null; flame: number[] | null } = {
        pit: null,
        flame: null,
      };

      scene.traverse((node: any) => {
        if (node.name === 'campfire_pit') {
          const position = new node.position.constructor();
          node.getWorldPosition(position);
          result.pit = [position.x, position.y, position.z];
        }

        if (node.name === 'campfire_flame_core') {
          const position = new node.position.constructor();
          node.getWorldPosition(position);
          result.flame = [position.x, position.y, position.z];
        }
      });

      return result;
    });

    expect(campfire.pit).not.toBeNull();
    expect(campfire.flame).not.toBeNull();

    const bounds = { minX: 2.5, maxX: 18.5, minZ: -16, maxZ: -8 };

    for (const point of [campfire.pit, campfire.flame]) {
      const [x, , z] = point as number[];
      expect(x).toBeGreaterThan(bounds.minX);
      expect(x).toBeLessThan(bounds.maxX);
      expect(z).toBeGreaterThan(bounds.minZ);
      expect(z).toBeLessThan(bounds.maxZ);
    }
  });

  test('lays one lawn plane under the whole campus', async ({ page }) => {
    await page.goto('/world');
    await waitForScene(page);
    await waitForSceneGraph(page);

    const ground = await page.evaluate(() => {
      const scene = (window as never as { __world: { scene: any } }).__world.scene;
      const lawns: number[][] = [];
      let meshes = 0;

      scene.traverse((node: any) => {
        if (!node.isMesh) {
          return;
        }

        meshes += 1;

        if (node.name === 'lawn') {
          const position = new node.position.constructor();
          node.getWorldPosition(position);
          node.geometry.computeBoundingBox();
          const box = node.geometry.boundingBox;
          lawns.push([
            position.x,
            position.z,
            box.max.x - box.min.x,
            box.max.z - box.min.z,
          ]);
        }
      });

      return { lawns, meshes };
    });

    expect(ground.lawns).toHaveLength(1);
    expect(ground.lawns[0][2]).toBeGreaterThanOrEqual(60);
    expect(ground.lawns[0][3]).toBeGreaterThanOrEqual(44);
  });
});
