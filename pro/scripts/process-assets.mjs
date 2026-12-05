import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');

const manifestPath = path.join(projectRoot, 'src', 'world', 'assets', 'manifest.json');
const charactersPath = path.join(projectRoot, 'src', 'world', 'assets', 'characters.json');
const kenneyPath = path.join(projectRoot, 'src', 'world', 'assets', 'kenney.json');

const asArray = (value) => (Array.isArray(value) ? value : value ? [value] : []);

const textureSize = (buffer, extension) => {
  const ext = extension.toLowerCase().replace('.', '');

  if (ext === 'png' && buffer.length >= 24) {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }

  if ((ext === 'jpg' || ext === 'jpeg') && buffer.length > 4) {
    let offset = 2;
    while (offset < buffer.length - 9) {
      if (buffer[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buffer[offset + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return {
          height: buffer.readUInt16BE(offset + 5),
          width: buffer.readUInt16BE(offset + 7),
        };
      }
      const length = buffer.readUInt16BE(offset + 2);
      offset += 2 + length;
    }
  }

  if (ext === 'hdr') {
    const header = buffer.toString('ascii', 0, Math.min(buffer.length, 512));
    const match = header.match(/-Y\s+(\d+)\s+\+X\s+(\d+)/);
    if (match) {
      return { height: Number(match[1]), width: Number(match[2]) };
    }
  }

  return null;
};

const readGlb = (filePath) => {
  const buffer = readFileSync(filePath);
  if (buffer.toString('ascii', 0, 4) !== 'glTF') {
    throw new Error(`${filePath} is not a GLB`);
  }
  const jsonLength = buffer.readUInt32LE(12);
  const json = JSON.parse(buffer.toString('utf8', 20, 20 + jsonLength));
  const binStart = 20 + jsonLength + 8;
  return { json, bin: buffer.subarray(binStart) };
};

const readGltf = (filePath) => {
  const json = JSON.parse(readFileSync(filePath, 'utf8'));
  const bufferUri = json.buffers?.[0]?.uri;
  const bin = bufferUri && !bufferUri.startsWith('data:')
    ? readFileSync(path.resolve(path.dirname(filePath), decodeURIComponent(bufferUri)))
    : null;

  return { json, bin };
};

const readModel = (filePath) =>
  filePath.toLowerCase().endsWith('.glb') ? readGlb(filePath) : readGltf(filePath);

const countTriangles = (json) => {
  let triangles = 0;

  for (const mesh of json.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      const mode = primitive.mode ?? 4;
      if (mode !== 4) {
        continue;
      }
      const accessorIndex = primitive.indices ?? primitive.attributes?.POSITION;
      const accessor = json.accessors?.[accessorIndex];
      if (typeof accessor?.count === 'number') {
        triangles += Math.floor(accessor.count / 3);
      }
    }
  }

  return triangles;
};

const imageDimensions = (json, bin, composedPath) => {
  const dimensions = [];

  for (const image of json.images ?? []) {
    if (image.bufferView !== undefined) {
      const view = json.bufferViews?.[image.bufferView];
      if (view && bin) {
        const start = view.byteOffset ?? 0;
        const bytes = bin.subarray(start, start + view.byteLength);
        const size = textureSize(bytes, image.mimeType?.includes('jpeg') ? 'jpg' : 'png');
        if (size) dimensions.push(size);
      }
      continue;
    }

    if (!image.uri) {
      continue;
    }

    if (image.uri.startsWith('data:')) {
      const match = image.uri.match(/^data:[^;]+;base64,(.*)$/);
      if (match) {
        const size = textureSize(Buffer.from(match[1], 'base64'), image.uri.includes('jpeg') ? 'jpg' : 'png');
        if (size) dimensions.push(size);
      }
      continue;
    }

    const imagePath = path.resolve(path.dirname(composedPath), decodeURIComponent(image.uri));
    if (existsSync(imagePath)) {
      const buffer = readFileSync(imagePath);
      const size = textureSize(buffer, path.extname(imagePath));
      if (size) dimensions.push(size);
    }
  }

  return dimensions;
};

const inspectModel = (filePath) => {
  const { json, bin } = readModel(filePath);
  const dimensions = imageDimensions(json, bin, filePath);
  const texturePx = dimensions.reduce(
    (largest, size) => Math.max(largest, size.width, size.height),
    0
  );

  return {
    triangles: countTriangles(json),
    texture_px: texturePx || null,
  };
};

const inspectImage = (filePath) => {
  const size = textureSize(readFileSync(filePath), path.extname(filePath));
  return {
    triangles: 0,
    texture_px: size ? Math.max(size.width, size.height) : null,
  };
};

const lastBasename = (value) => path.basename(decodeURIComponent(String(value)).replace(/\\/g, '/'));

const loadJson = (filePath, fallback) =>
  existsSync(filePath) ? JSON.parse(readFileSync(filePath, 'utf8')) : fallback;

const buildProcessedMap = () => {
  const characters = loadJson(charactersPath, {});
  const kenney = loadJson(kenneyPath, {});
  const kenneyByFile = new Map();

  for (const group of ['furniture', 'nature']) {
    for (const entry of Object.values(kenney[group] ?? {})) {
      if (entry?.url) {
        kenneyByFile.set(lastBasename(entry.url), `public${entry.url}`);
      }
    }
  }

  const clipPath = path.join(
    projectRoot,
    'public',
    String(characters.animations ?? '/assets/characters/animations/clips.glb').replace(/^\//, '')
  );
  const clips = existsSync(clipPath) ? readModel(clipPath).json : { animations: [] };
  const clipNames = new Set((clips.animations ?? []).map((clip) => clip.name));

  return (asset) => {
    if (asset.category === 'CHR') {
      const body = asset.id === 'CHR-001' ? characters.female : characters.male;
      return body?.url ? `public${body.url}` : null;
    }

    if (asset.category === 'ANM') {
      return asset.clip && clipNames.has(asset.clip)
        ? `public${characters.animations ?? '/assets/characters/animations/clips.glb'}`
        : null;
    }

    if (['FRN', 'NAT', 'PRP'].includes(asset.category)) {
      for (const raw of asArray(asset.files?.raw).slice().reverse()) {
        const match = kenneyByFile.get(lastBasename(raw));
        if (match) {
          return match;
        }
      }
    }

    return null;
  };
};

export function processManifest({
  manifestPath: sourceManifestPath = manifestPath,
  write = false,
} = {}) {
  const manifest = JSON.parse(readFileSync(sourceManifestPath, 'utf8'));
  const resolveProcessed = buildProcessedMap();
  const summary = { processed: 0, sourced: 0, planned: 0, missing_files: [] };

  for (const asset of manifest.assets ?? []) {
    if (asset.status === 'planned') {
      summary.planned += 1;
      continue;
    }

    const rawFiles = asArray(asset.files?.raw).map((value) =>
      path.resolve(projectRoot, decodeURIComponent(String(value)))
    );

    if (rawFiles.length === 0) {
      summary.planned += 1;
      continue;
    }

    const modelFile = rawFiles.find((file) => /\.(gltf|glb)$/i.test(file));
    const imageFile = rawFiles.find((file) => /\.(png|jpe?g|hdr)$/i.test(file));

    if (!modelFile && !imageFile) {
      summary.planned += 1;
      continue;
    }

    let triangles = 0;
    let texturePx = null;

    for (const file of rawFiles) {
      if (!existsSync(file)) {
        summary.missing_files.push(path.relative(projectRoot, file));
        continue;
      }

      if (/\.(gltf|glb)$/i.test(file)) {
        const stats = inspectModel(file);
        triangles += stats.triangles;
        texturePx = Math.max(texturePx ?? 0, stats.texture_px ?? 0) || null;
      } else if (/\.(png|jpe?g|hdr)$/i.test(file)) {
        const stats = inspectImage(file);
        texturePx = Math.max(texturePx ?? 0, stats.texture_px ?? 0) || null;
      }
    }

    if (asset.category === 'ANM') {
      triangles = 0;
    }

    const processed = resolveProcessed(asset);
    const processedFile = processed ? path.resolve(projectRoot, processed) : null;

    if (processedFile && existsSync(processedFile) && /\.(gltf|glb)$/i.test(processedFile)) {
      const stats = inspectModel(processedFile);
      triangles = asset.category === 'ANM' ? 0 : stats.triangles;
      texturePx = stats.texture_px;
    }

    asset.triangles = triangles;
    if (texturePx !== null) {
      asset.texture_px = texturePx;
    }
    if (processed) {
      asset.files = { ...(asset.files ?? {}), processed };
      asset.status = 'processed';
      summary.processed += 1;
    } else {
      summary.sourced += 1;
    }
  }

  if (write) {
    writeFileSync(sourceManifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  }

  return { manifest, summary };
}

const isCli =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isCli) {
  const { summary } = processManifest({ write: process.argv.includes('--write') });
  console.log(`[assets] processed ${summary.processed}, sourced ${summary.sourced}, planned ${summary.planned}`);
  if (summary.missing_files.length > 0) {
    console.error(`[assets] missing ${summary.missing_files.length} raw file(s):`);
    for (const file of summary.missing_files.slice(0, 10)) {
      console.error(`  ${file}`);
    }
    process.exit(1);
  }
  if (!process.argv.includes('--write')) {
    console.log('[assets] dry run; pass --write to update manifest.json');
  }
}
