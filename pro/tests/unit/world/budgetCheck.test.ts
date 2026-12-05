import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { evaluateBudget } from '../../../scripts/budget-check.mjs';

const tempDirs: string[] = [];
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const worldManifest = JSON.parse(
  readFileSync(path.join(projectRoot, 'src/world/assets/manifest.json'), 'utf8')
);

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Phase 6 budget-check enforcement', () => {
  it('fails when the initial bundle fixture exceeds 3 MB (3.1 MB fixture)', async () => {
    const root = mkdtempSync(path.join(tmpdir(), 'budget-test-'));
    tempDirs.push(root);

    mkdirSync(path.join(root, '.vite'), { recursive: true });
    mkdirSync(path.join(root, 'assets'), { recursive: true });

    writeFileSync(path.join(root, 'index.html'), '<!doctype html><html></html>');
    const oversizedBytes = Math.round(3.1 * 1024 * 1024);
    writeFileSync(path.join(root, 'assets', 'entry.js'), Buffer.alloc(oversizedBytes, 65));
    writeFileSync(
      path.join(root, '.vite', 'manifest.json'),
      JSON.stringify({
        'index.html': { file: 'assets/entry.js', css: [], imports: [] },
      })
    );

    const result = await evaluateBudget({ distDir: root });
    expect(result.ok).toBe(false);
    expect(result.failures.some((msg) => msg.includes('initial download'))).toBe(true);
  });

  it('fails when a manifest texture exceeds its category texture_px limit', async () => {
    const root = mkdtempSync(path.join(tmpdir(), 'budget-tex-'));
    tempDirs.push(root);

    mkdirSync(path.join(root, '.vite'), { recursive: true });
    mkdirSync(path.join(root, 'assets'), { recursive: true });
    writeFileSync(path.join(root, 'index.html'), '<!doctype html>');
    writeFileSync(path.join(root, 'assets', 'entry.js'), 'console.log(1);');
    writeFileSync(
      path.join(root, '.vite', 'manifest.json'),
      JSON.stringify({
        'index.html': { file: 'assets/entry.js', css: [], imports: [] },
      })
    );

    const worldManifestPath = path.join(root, 'manifest.json');
    writeFileSync(
      worldManifestPath,
      JSON.stringify({
        assets: [
          { id: 'CHR-001', category: 'CHR', texture_px: 2048 },
          { id: 'ENV-001', category: 'ENV', texture_px: 4096 },
        ],
      })
    );

    const result = await evaluateBudget({ distDir: root, worldManifestPath });
    expect(result.ok).toBe(false);
    expect(result.failures.some((msg) => msg.includes('CHR-001'))).toBe(true);
    expect(result.failures.some((msg) => msg.includes('ENV-001'))).toBe(true);
  });

  it('fails when a processed mesh has no recorded triangle count', async () => {
    const root = mkdtempSync(path.join(tmpdir(), 'budget-tri-'));
    tempDirs.push(root);

    mkdirSync(path.join(root, '.vite'), { recursive: true });
    mkdirSync(path.join(root, 'assets'), { recursive: true });
    writeFileSync(path.join(root, 'index.html'), '<!doctype html>');
    writeFileSync(path.join(root, 'assets', 'entry.js'), 'console.log(1);');
    writeFileSync(
      path.join(root, '.vite', 'manifest.json'),
      JSON.stringify({
        'index.html': { file: 'assets/entry.js', css: [], imports: [] },
      })
    );

    const worldManifestPath = path.join(root, 'manifest.json');
    writeFileSync(
      worldManifestPath,
      JSON.stringify({
        assets: [
          {
            id: 'FRN-001',
            category: 'FRN',
            status: 'processed',
            files: { processed: 'public/assets/kenney/furniture/desk.glb' },
            triangles: null,
          },
        ],
      })
    );

    const result = await evaluateBudget({ distDir: root, worldManifestPath });
    expect(result.ok).toBe(false);
    expect(result.failures.some((msg) => msg.includes('FRN-001'))).toBe(true);
  });

  it('records a triangle count for every processed mesh in the repository manifest', () => {
    const meshCategories = new Set(['CHR', 'ANM', 'FRN', 'NAT', 'PRP']);
    const processed = worldManifest.assets.filter(
      (asset) =>
        asset.status === 'processed' &&
        asset.files?.processed &&
        meshCategories.has(asset.category)
    );

    expect(processed.length).toBeGreaterThan(0);
    for (const asset of processed) {
      expect(asset.triangles, `${asset.id} triangle count`).toEqual(expect.any(Number));
    }
  });
});
