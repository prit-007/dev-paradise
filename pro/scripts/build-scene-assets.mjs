import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rawRoot = path.join(root, 'assets', 'raw');
const publicRoot = path.join(root, 'public', 'assets', 'kenney');
const manifestPath = path.join(root, 'src', 'world', 'assets', 'kenney.json');

const FURNITURE = [
  { key: 'desk', file: 'desk.glb', scale: 2 },
  { key: 'chair_desk', file: 'chairDesk.glb', scale: 2.2 },
  { key: 'chair', file: 'chair.glb', scale: 2.2 },
  { key: 'monitor', file: 'computerScreen.glb', scale: 2.2 },
  { key: 'rug', file: 'rugRectangle.glb', scale: 2.2 },
  { key: 'potted_plant', file: 'pottedPlant.glb', scale: 2.2 },
  { key: 'lounge_chair', file: 'loungeChair.glb', scale: 2.4 },
  { key: 'coffee_table', file: 'sideTable.glb', scale: 2.2 },
  { key: 'coffee_machine', file: 'kitchenCoffeeMachine.glb', scale: 2.2 },
  { key: 'floor_lamp', file: 'lampRoundFloor.glb', scale: 1.8 },
  { key: 'bookcase', file: 'bookcaseClosed.glb', scale: 2.2 },
  { key: 'side_table', file: 'sideTable.glb', scale: 2.2 },
  { key: 'stool', file: 'stoolBar.glb', scale: 2 },
];

const NATURE = [
  { key: 'tree_oak', file: 'tree_oak.glb', scale: 3.4 },
  { key: 'tree_default', file: 'tree_default.glb', scale: 3 },
  { key: 'tree_pine', file: 'tree_cone.glb', scale: 3.4 },
  { key: 'bush', file: 'plant_bush.glb', scale: 3 },
  { key: 'bush_small', file: 'plant_bushSmall.glb', scale: 2.6 },
  { key: 'rock_small', file: 'rock_smallA.glb', scale: 2.6 },
  { key: 'rock_large', file: 'rock_largeA.glb', scale: 1.5 },
  { key: 'stone_path', file: 'path_stone.glb', scale: 1.2 },
  { key: 'campfire_logs', file: 'campfire_logs.glb', scale: 2.4 },
];

const readBounds = async (filePath) => {
  const buffer = await readFile(filePath);
  const jsonLength = buffer.readUInt32LE(12);
  const json = JSON.parse(buffer.subarray(20, 20 + jsonLength).toString('utf8'));

  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];

  for (const mesh of json.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      const accessor = json.accessors[primitive.attributes.POSITION];
      for (let axis = 0; axis < 3; axis += 1) {
        min[axis] = Math.min(min[axis], accessor.min[axis]);
        max[axis] = Math.max(max[axis], accessor.max[axis]);
      }
    }
  }

  return {
    min,
    max,
    center: min.map((value, axis) => (value + max[axis]) / 2),
    size: min.map((value, axis) => max[axis] - value),
  };
};

const copyPack = async (pack, entries, folder) => {
  const source = path.join(rawRoot, pack, 'extracted', 'Models', 'GLTF format');
  const target = path.join(publicRoot, folder);

  if (!existsSync(source)) {
    throw new Error(`missing raw pack: ${source}`);
  }

  await mkdir(target, { recursive: true });

  const result = {};

  for (const entry of entries) {
    const from = path.join(source, entry.file);
    const to = path.join(target, entry.file);

    if (!existsSync(from)) {
      throw new Error(`missing asset: ${from}`);
    }

    await copyFile(from, to);

    const bounds = await readBounds(from);

    result[entry.key] = {
      url: `/assets/kenney/${folder}/${entry.file}`,
      scale: entry.scale,
      center: bounds.center.map((value) => Number(value.toFixed(4))),
      base: Number(bounds.min[1].toFixed(4)),
      size: bounds.size.map((value) => Number(value.toFixed(4))),
    };
  }

  return result;
};

const furniture = await copyPack('kenney-furniture-kit', FURNITURE, 'furniture');
const nature = await copyPack('kenney-nature-kit', NATURE, 'nature');

const manifest = {
  version: 1,
  generated_by: 'scripts/build-scene-assets.mjs',
  furniture,
  nature,
};

await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

const count = Object.keys(furniture).length + Object.keys(nature).length;
process.stdout.write(`kenney scene assets: ${count} models\n`);
