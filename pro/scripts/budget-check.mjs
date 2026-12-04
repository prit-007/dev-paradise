import { existsSync, readdirSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SIZE_BUDGETS, TEXTURE_BUDGETS } from '../src/world/data/budgets.js';

const toMb = (bytes) => (bytes / (1024 * 1024)).toFixed(2);

export async function evaluateBudget({
  distDir,
  worldManifestPath = null,
  sizeBudgets = SIZE_BUDGETS,
  textureBudgets = TEXTURE_BUDGETS,
} = {}) {
  const manifestPath = path.join(distDir, '.vite', 'manifest.json');
  const failures = [];

  if (!existsSync(manifestPath)) {
    return {
      ok: false,
      initialBytes: 0,
      fullSceneBytes: 0,
      initialChunksCount: 0,
      assetFiles: 0,
      failures: [`no build manifest at ${manifestPath}. Run "npm run build" first.`],
    };
  }

  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const entryKey = 'index.html';
  const entry = manifest[entryKey];

  if (!entry) {
    return {
      ok: false,
      initialBytes: 0,
      fullSceneBytes: 0,
      initialChunksCount: 0,
      assetFiles: 0,
      failures: [`build manifest has no "${entryKey}" entry.`],
    };
  }

  const sizeOf = (file) => statSync(path.join(distDir, file)).size;
  const initialChunks = new Set();
  const collectInitial = (key) => {
    if (!key || initialChunks.has(key)) return;
    const chunk = manifest[key];
    if (!chunk) return;
    initialChunks.add(key);
    (chunk.imports ?? []).forEach(collectInitial);
  };
  collectInitial(entryKey);

  let initialBytes = 0;
  for (const key of initialChunks) {
    const chunk = manifest[key];
    initialBytes += sizeOf(chunk.file);
    (chunk.css ?? []).forEach((cssFile) => {
      initialBytes += sizeOf(cssFile);
    });
  }

  const indexHtmlPath = path.join(distDir, 'index.html');
  if (existsSync(indexHtmlPath)) {
    initialBytes += statSync(indexHtmlPath).size;
  }

  const assetsDir = path.join(distDir, 'assets');
  let fullSceneBytes = 0;
  let assetFiles = 0;

  const collectAssets = (directory) => {
    for (const dirEntry of readdirSync(directory, { withFileTypes: true })) {
      const fullPath = path.join(directory, dirEntry.name);
      if (dirEntry.isDirectory()) {
        collectAssets(fullPath);
        continue;
      }
      if (dirEntry.name.endsWith('.map')) continue;
      fullSceneBytes += statSync(fullPath).size;
      assetFiles += 1;
    }
  };

  if (existsSync(assetsDir)) {
    collectAssets(assetsDir);
  }

  if (initialBytes > sizeBudgets.initialDownloadBytes) {
    failures.push(
      `initial download ${toMb(initialBytes)} MB exceeds the ${toMb(
        sizeBudgets.initialDownloadBytes
      )} MB budget`
    );
  }

  if (fullSceneBytes > sizeBudgets.fullSceneBytes) {
    failures.push(
      `full scene ${toMb(fullSceneBytes)} MB exceeds the ${toMb(
        sizeBudgets.fullSceneBytes
      )} MB budget`
    );
  }

  if (worldManifestPath && existsSync(worldManifestPath)) {
    const worldManifest = JSON.parse(await readFile(worldManifestPath, 'utf8'));
    const meshCategories = new Set(['CHR', 'ANM', 'FRN', 'NAT', 'PRP']);
    for (const asset of worldManifest.assets ?? []) {
      if (typeof asset.texture_px === 'number') {
        const limit =
          asset.category === 'CHR'
            ? textureBudgets.characterMaxPx
            : textureBudgets.environmentMaxPx;
        if (asset.texture_px > limit) {
          failures.push(
            `asset ${asset.id} texture_px ${asset.texture_px} exceeds ${limit}px limit`
          );
        }
      }

      if (
        asset.status === 'processed' &&
        asset.files?.processed &&
        meshCategories.has(asset.category) &&
        typeof asset.triangles !== 'number'
      ) {
        failures.push(`asset ${asset.id} is processed but has no triangle count`);
      }
    }
  }

  return {
    ok: failures.length === 0,
    initialBytes,
    fullSceneBytes,
    initialChunksCount: initialChunks.size,
    assetFiles,
    failures,
  };
}

const isCli =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isCli) {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const projectRoot = path.resolve(scriptDir, '..');
  const distDir = path.join(projectRoot, 'dist');
  const worldManifestPath = path.join(projectRoot, 'src', 'world', 'assets', 'manifest.json');

  const result = await evaluateBudget({ distDir, worldManifestPath });

  console.log(
    `[budget] initial download ${toMb(result.initialBytes)} MB (budget ${toMb(
      SIZE_BUDGETS.initialDownloadBytes
    )} MB, ${result.initialChunksCount} chunk(s))`
  );
  console.log(
    `[budget] full scene ${toMb(result.fullSceneBytes)} MB (budget ${toMb(
      SIZE_BUDGETS.fullSceneBytes
    )} MB, ${result.assetFiles} asset file(s))`
  );

  for (const failure of result.failures) {
    console.error(`[budget] FAIL ${failure}`);
  }

  if (!result.ok) {
    console.error('[budget] budget exceeded');
    process.exit(1);
  }

  console.log('[budget] OK');
}
