import { existsSync, readdirSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SIZE_BUDGETS } from '../src/world/data/budgets.js';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');
const distDir = path.join(projectRoot, 'dist');
const manifestPath = path.join(distDir, '.vite', 'manifest.json');
const entryKey = 'index.html';

const failures = [];

const toMb = (bytes) => (bytes / (1024 * 1024)).toFixed(2);

const fail = (message) => {
  failures.push(message);
  console.error(`[budget] FAIL ${message}`);
};

if (!existsSync(manifestPath)) {
  console.error(`[budget] FAIL no build manifest at ${manifestPath}. Run "npm run build" first.`);
  process.exit(1);
}

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const entry = manifest[entryKey];

if (!entry) {
  console.error(`[budget] FAIL build manifest has no "${entryKey}" entry.`);
  process.exit(1);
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
if (existsSync(assetsDir)) {
  for (const file of readdirSync(assetsDir)) {
    if (file.endsWith('.map')) continue;
    const fullPath = path.join(assetsDir, file);
    if (statSync(fullPath).isFile()) {
      fullSceneBytes += statSync(fullPath).size;
    }
  }
}

console.log(
  `[budget] initial download ${toMb(initialBytes)} MB (budget ${toMb(
    SIZE_BUDGETS.initialDownloadBytes
  )} MB, ${initialChunks.size} chunk(s))`
);
console.log(
  `[budget] full scene ${toMb(fullSceneBytes)} MB (budget ${toMb(SIZE_BUDGETS.fullSceneBytes)} MB)`
);

if (initialBytes > SIZE_BUDGETS.initialDownloadBytes) {
  fail(
    `initial download ${toMb(initialBytes)} MB exceeds the ${toMb(
      SIZE_BUDGETS.initialDownloadBytes
    )} MB budget`
  );
}

if (fullSceneBytes > SIZE_BUDGETS.fullSceneBytes) {
  fail(
    `full scene ${toMb(fullSceneBytes)} MB exceeds the ${toMb(
      SIZE_BUDGETS.fullSceneBytes
    )} MB budget`
  );
}

if (failures.length > 0) {
  console.error('[budget] budget exceeded');
  process.exit(1);
}

console.log('[budget] OK');
