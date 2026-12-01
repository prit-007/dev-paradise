import { test, expect } from '@playwright/test';
import { waitForScene } from './helpers';

test.describe('World route characters', () => {
  test('mounts the seven characters with valid poses, outfits, anchors, and clearance', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const errors: string[] = [];

    page.on('console', (message) => {
      if (
        message.type() === 'error' &&
        !message.text().includes('ERR_INTERNET_DISCONNECTED')
      ) {
        errors.push(message.text());
      }
    });
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto('/world');
    await waitForScene(page);

    await page.waitForFunction(
      () =>
        (window.__world?.characters?.length ?? 0) === 7 &&
        Boolean((window as never as { __world?: { scene?: any } }).__world?.scene),
      undefined,
      {
        timeout: 180_000,
      }
    );

    const report = await page.evaluate(() => {
      const w = window as never as {
        __world: {
          characters: Array<{
            id: string;
            station: string;
            state: string;
            clip: string;
            position: number[];
            pelvisY: number;
            rootTiltDeg: number;
            hair: string;
            shirt: string;
            trousers: string;
            anchorName: string;
          }>;
          scene: any;
        };
      };

      const scene = w.__world.scene;
      const charactersGroup = scene.getObjectByName('characters');
      const characterGroupNames: string[] = [];
      let extraPeople = 0;

      scene.traverse((node: any) => {
        if (node.name?.startsWith('character_')) {
          characterGroupNames.push(node.name);
        }
        if (
          node.isSkinnedMesh &&
          !node.parent?.name?.startsWith('character_') &&
          !node.ancestors?.some?.((a: any) => a.name?.startsWith('character_'))
        ) {
          // Check ancestor chain
          let cur = node.parent;
          let insideCharacter = false;
          while (cur) {
            if (cur.name?.startsWith('character_')) {
              insideCharacter = true;
              break;
            }
            cur = cur.parent;
          }
          if (!insideCharacter) {
            extraPeople += 1;
          }
        }
      });

      const anchorsFound = w.__world.characters.map((c) => {
        const charGroup = scene.getObjectByName(`character_${c.id}`);
        const anchor = charGroup?.getObjectByName(c.anchorName);
        return Boolean(anchor);
      });

      // Check character positions against desk and wall bounding boxes (horizontal XZ)
      const obstacles: Array<{
        name: string;
        minX: number;
        maxX: number;
        minZ: number;
        maxZ: number;
      }> = [];

      scene.traverse((node: any) => {
        if (!node.name) return;
        if (node.name.startsWith('desk_') || node.name.startsWith('wall_')) {
          node.updateWorldMatrix(true, true);
          let minX = Infinity;
          let maxX = -Infinity;
          let minZ = Infinity;
          let maxZ = -Infinity;
          node.traverse((child: any) => {
            if (!child.isMesh || !child.geometry) return;
            if (!child.geometry.boundingBox) child.geometry.computeBoundingBox();
            const bb = child.geometry.boundingBox.clone().applyMatrix4(child.matrixWorld);
            minX = Math.min(minX, bb.min.x);
            maxX = Math.max(maxX, bb.max.x);
            minZ = Math.min(minZ, bb.min.z);
            maxZ = Math.max(maxZ, bb.max.z);
          });
          if (Number.isFinite(minX)) {
            obstacles.push({ name: node.name, minX, maxX, minZ, maxZ });
          }
        }
      });

      const collisions: string[] = [];
      for (const c of w.__world.characters) {
        const [cx, , cz] = c.position;
        for (const obs of obstacles) {
          // Shrink obstacle slightly by 0.08 m so touching desk edge isn't flagged as inside
          if (
            cx > obs.minX + 0.08 &&
            cx < obs.maxX - 0.08 &&
            cz > obs.minZ + 0.08 &&
            cz < obs.maxZ - 0.08
          ) {
            collisions.push(`${c.id} inside ${obs.name}`);
          }
        }
      }

      return {
        characters: w.__world.characters,
        characterCount: charactersGroup?.children?.length ?? characterGroupNames.length,
        extraPeople,
        anchorsFound,
        collisions,
      };
    });

    expect(report.characters).toHaveLength(7);
    expect(report.characterCount).toBe(7);
    expect(report.extraPeople).toBe(0);
    expect(report.anchorsFound.every(Boolean)).toBe(true);
    expect(report.collisions).toEqual([]);

    // Unique shirt + trouser + hair combination
    const outfitKeys = new Set(
      report.characters.map((c) => `${c.shirt}|${c.trousers}|${c.hair}`)
    );
    expect(outfitKeys.size).toBe(7);

    for (const character of report.characters) {
      expect(character.station).toBeTruthy();
      expect(character.state).toBeTruthy();
      expect(character.clip).toBeTruthy();
      expect(character.position).toHaveLength(3);

      // Root bone upright within 15 deg except during walk/break
      if (character.state !== 'walk' && !character.state.startsWith('break_')) {
        expect(
          character.rootTiltDeg,
          `${character.id} root tilted ${character.rootTiltDeg} deg`
        ).toBeLessThanOrEqual(15);
      }

      // Pelvis height: seated at chair seat height (~0.30..0.48m), standing at hip height (~0.65..1.05m)
      if (character.state.endsWith('_sit')) {
        expect(character.pelvisY, `${character.id} seated pelvisY`).toBeGreaterThanOrEqual(0.28);
        expect(character.pelvisY, `${character.id} seated pelvisY`).toBeLessThanOrEqual(0.48);
      } else if (character.state.endsWith('_stand')) {
        expect(character.pelvisY, `${character.id} standing pelvisY`).toBeGreaterThanOrEqual(0.62);
        expect(character.pelvisY, `${character.id} standing pelvisY`).toBeLessThanOrEqual(1.05);
      }
    }

    expect(errors).toEqual([]);
  });
});
