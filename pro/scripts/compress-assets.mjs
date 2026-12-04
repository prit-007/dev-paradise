import { existsSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');
const publicRoot = path.join(projectRoot, 'public');
const charactersPath = path.join(projectRoot, 'src/world/assets/characters.json');
const kenneyPath = path.join(projectRoot, 'src/world/assets/kenney.json');
const gltfpack = path.join(projectRoot, 'node_modules', '.bin', 'gltfpack');

if (!existsSync(gltfpack)) {
  throw new Error('gltfpack is missing. Run "npm install" first.');
}

const size = (file) => statSync(file).size;

const isMeshoptCompressed = (file) => {
  if (!file.toLowerCase().endsWith('.glb') || !existsSync(file)) {
    return false;
  }
  const buffer = readFileSync(file);
  if (buffer.toString('ascii', 0, 4) !== 'glTF') {
    return false;
  }
  const jsonLength = buffer.readUInt32LE(12);
  const json = JSON.parse(buffer.toString('utf8', 20, 20 + jsonLength));
  return (json.extensionsUsed ?? []).includes('EXT_meshopt_compression');
};

const packFlags = process.env.GLTFPACK_NOQ ? ['-c', '-kn', '-noq'] : ['-c', '-kn'];

const compress = (input, output) => {
  const temp = `${output}.tmp.glb`;
  rmSync(temp, { force: true });

  const result = spawnSync(gltfpack, ['-i', input, '-o', temp, ...packFlags], {
    stdio: 'pipe',
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    rmSync(temp, { force: true });
    throw new Error(`gltfpack failed for ${path.relative(projectRoot, input)}:\n${result.stderr}`);
  }

  renameSync(temp, output);
  return { before: size(input), after: size(output) };
};

const publicFile = (url) => path.join(publicRoot, String(url).replace(/^\//, ''));

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const writeJson = (file, value) => writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);

const characters = readJson(charactersPath);
const kenney = readJson(kenneyPath);
const deleteAfter = [];
let totalBefore = 0;
let totalAfter = 0;

const skipped = [];

const processModel = (input, output) => {
  if (!existsSync(input) || isMeshoptCompressed(output)) {
    return false;
  }

  let result;
  try {
    result = compress(input, output);
  } catch (error) {
    const message = String(error.message).split('\n')[0];
    skipped.push(path.relative(publicRoot, input));
    console.warn(`[compress] skipped ${path.relative(publicRoot, input)}: ${message}`);
    return false;
  }

  totalBefore += result.before;
  totalAfter += result.after;
  console.log(
    `[compress] ${path.relative(publicRoot, input)} -> ${path.relative(publicRoot, output)} ` +
      `(${(result.before / 1024).toFixed(0)} KB -> ${(result.after / 1024).toFixed(0)} KB)`
  );
  return true;
};

const toGlb = (url) => String(url).replace(/\.gltf$/i, '.glb');

for (const group of ['furniture', 'nature']) {
  for (const entry of Object.values(kenney[group] ?? {})) {
    const input = publicFile(entry.url);
    if (!input.toLowerCase().endsWith('.glb')) {
      continue;
    }
    processModel(input, input);
  }
}

const compressCharacters = process.argv.includes('--characters');
const compressAnimations = process.argv.includes('--animations');

for (const key of compressCharacters ? ['male', 'female'] : []) {
  const entry = characters[key];
  if (!entry?.url) {
    continue;
  }
  const input = publicFile(entry.url);
  const output = input.toLowerCase().endsWith('.glb')
    ? input
    : `${input.replace(/\.gltf$/i, '')}.glb`;
  const ready = isMeshoptCompressed(output) || processModel(input, output);
  if (ready) {
    entry.url = output === input ? entry.url : toGlb(entry.url);
    if (output !== input) {
      deleteAfter.push(input, input.replace(/\.gltf$/i, '.bin'));
    }

    const directory = path.dirname(input);
    for (const file of [
      'T_Eye_Brown.png',
      'T_Hair_1_BaseColor.png',
      'T_Hair_2_BaseColor.png',
      'T_Superhero_Female_Dark_BaseColor.png',
      'T_Superhero_Male_Dark.png',
    ]) {
      deleteAfter.push(path.join(directory, file));
    }
  }
}

for (const entry of compressCharacters ? Object.values(characters.hairstyles ?? {}) : []) {
  if (!entry?.url) {
    continue;
  }
  const input = publicFile(entry.url);
  const output = input.toLowerCase().endsWith('.glb')
    ? input
    : `${input.replace(/\.gltf$/i, '')}.glb`;
  const ready = isMeshoptCompressed(output) || processModel(input, output);
  if (ready) {
    entry.url = output === input ? entry.url : toGlb(entry.url);
    if (output !== input) {
      deleteAfter.push(input, input.replace(/\.gltf$/i, '.bin'));
    }
  }
}

if (characters.animations && compressAnimations) {
  const input = publicFile(characters.animations);
  const output = input.toLowerCase().endsWith('.glb')
    ? input
    : `${input.replace(/\.gltf$/i, '')}.glb`;
  const ready = isMeshoptCompressed(output) || processModel(input, output);
  if (ready) {
    characters.animations = output === input ? characters.animations : toGlb(characters.animations);
    if (output !== input) {
      deleteAfter.push(input, input.replace(/\.gltf$/i, '.bin'));
    }
  }
} else if (characters.animations) {
  console.log('[compress] characters/animations left uncompressed (pass --characters / --animations to opt in)');
}

writeJson(charactersPath, characters);
writeJson(kenneyPath, kenney);

for (const file of deleteAfter) {
  rmSync(file, { force: true });
}

console.log(
  `[compress] ${deleteAfter.length} legacy file(s) removed; ` +
    `${(totalBefore / 1024).toFixed(0)} KB -> ${(totalAfter / 1024).toFixed(0)} KB`
);
if (skipped.length > 0) {
  console.log(`[compress] ${skipped.length} unsupported file(s) left unchanged`);
}
