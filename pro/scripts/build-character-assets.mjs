import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');

const rawRoot = path.join(
  projectRoot,
  'assets/raw/quaternius-universal-base-characters/extracted/Universal Base Characters[Standard]/Base Characters/Godot - UE'
);
const outputRoot = path.join(projectRoot, 'public/assets/characters');
const manifestPath = path.join(projectRoot, 'src/world/assets/characters.json');

const TEXTURE_LIMIT = 1024;

const CRC_TABLE = (() => {
  const table = new Int32Array(256);

  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }

  return table;
})();

const crc32 = (buffer) => {
  let crc = -1;

  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }

  return (crc ^ -1) >>> 0;
};

const chunk = (type, data) => {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typed = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typed), 0);

  return Buffer.concat([length, typed, crc]);
};

function decodePng(buffer) {
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 8;
  let colorType = 6;
  let interlace = 0;
  const idat = [];

  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);

    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === 'IDAT') {
      idat.push(Buffer.from(data));
    } else if (type === 'IEND') {
      break;
    }

    offset += 12 + length;
  }

  if (bitDepth !== 8 || interlace !== 0) {
    throw new Error(`unsupported png (depth ${bitDepth}, interlace ${interlace})`);
  }

  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 0 ? 1 : 4;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const pixels = Buffer.alloc(height * stride);
  let position = 0;

  for (let y = 0; y < height; y += 1) {
    const filter = raw[position];
    position += 1;
    const line = raw.subarray(position, position + stride);
    position += stride;
    const out = pixels.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? pixels.subarray((y - 1) * stride, y * stride) : null;

    for (let x = 0; x < stride; x += 1) {
      const a = x >= channels ? out[x - channels] : 0;
      const b = prev ? prev[x] : 0;
      const c = prev && x >= channels ? prev[x - channels] : 0;
      let value = line[x];

      if (filter === 1) value += a;
      else if (filter === 2) value += b;
      else if (filter === 3) value += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        value += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }

      out[x] = value & 0xff;
    }
  }

  return { width, height, channels, pixels };
}

function encodePng({ width, height, channels, pixels }) {
  const colorType = channels === 4 ? 6 : channels === 3 ? 2 : 0;
  const stride = width * channels;
  const raw = Buffer.alloc(height * (stride + 1));

  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = colorType;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function resize(image, limit) {
  if (image.width <= limit && image.height <= limit) {
    return image;
  }

  const scale = Math.min(limit / image.width, limit / image.height);
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const pixels = Buffer.alloc(width * height * image.channels);

  for (let y = 0; y < height; y += 1) {
    const y0 = Math.floor((y * image.height) / height);
    const y1 = Math.max(y0 + 1, Math.floor(((y + 1) * image.height) / height));

    for (let x = 0; x < width; x += 1) {
      const x0 = Math.floor((x * image.width) / width);
      const x1 = Math.max(x0 + 1, Math.floor(((x + 1) * image.width) / width));

      for (let channel = 0; channel < image.channels; channel += 1) {
        let total = 0;
        let count = 0;

        for (let sy = y0; sy < y1 && sy < image.height; sy += 1) {
          for (let sx = x0; sx < x1 && sx < image.width; sx += 1) {
            total += image.pixels[(sy * image.width + sx) * image.channels + channel];
            count += 1;
          }
        }

        pixels[(y * width + x) * image.channels + channel] = Math.round(total / count);
      }
    }
  }

  return { width, height, channels: image.channels, pixels };
}

const BODIES = [
  { id: 'male', file: 'Superhero_Male_FullBody' },
  { id: 'female', file: 'Superhero_Female_FullBody' },
];

const IMAGE_ALIASES = {
  'T_Hair_1_Normal_png.png': 'T_Hair_1_Normal.png',
  'T_Eye_Normal_png.png': 'T_Eye_Normal.png',
};

const manifest = {};

for (const body of BODIES) {
  const source = path.join(rawRoot, body.file);
  const gltf = JSON.parse(readFileSync(`${source}.gltf`, 'utf8'));
  const target = path.join(outputRoot, body.id);
  mkdirSync(target, { recursive: true });

  const keepImages = new Set();
  const dropImages = new Set();

  for (const material of gltf.materials ?? []) {
    const pbr = material.pbrMetallicRoughness ?? {};

    for (const slot of ['normalTexture', 'metallicRoughnessTexture', 'emissiveTexture', 'occlusionTexture']) {
      if (pbr[slot]) {
        const index = pbr[slot].index;
        const image = gltf.textures?.[index]?.source;
        if (image !== undefined) {
          dropImages.add(image);
        }
        delete pbr[slot];
      }
    }

    if (pbr.baseColorTexture) {
      const image = gltf.textures?.[pbr.baseColorTexture.index]?.source;
      if (image !== undefined) {
        keepImages.add(image);
      }
    }
  }

  const wanted = (gltf.images ?? [])
    .map((_, index) => index)
    .filter((index) => keepImages.has(index) || !dropImages.has(index))
    .filter((index) => {
      const uri = gltf.images[index].uri ?? '';
      return uri.includes('BaseColor') || uri.includes('Brown') || uri.includes('Dark');
    });

  const written = new Map();
  let bytes = 0;

  for (const image of wanted) {
    const sourceUri = gltf.images[image].uri;
    const targetUri = IMAGE_ALIASES[sourceUri] ?? sourceUri;
    const sourcePath = path.join(rawRoot, targetUri);

    if (!existsSync(sourcePath)) {
      continue;
    }

    const decoded = decodePng(readFileSync(sourcePath));
    const resized = resize(decoded, TEXTURE_LIMIT);
    const encoded = encodePng(resized);
    writeFileSync(path.join(target, targetUri), encoded);
    written.set(image, targetUri);
    bytes += encoded.length;
  }

  const imageRemap = new Map();
  gltf.images = (gltf.images ?? [])
    .map((image, index) => ({ image, index }))
    .filter(({ index }) => written.has(index))
    .map(({ image, index }, next) => {
      imageRemap.set(index, next);
      return { ...image, uri: written.get(index) };
    });

  const textureRemap = new Map();
  gltf.textures = (gltf.textures ?? [])
    .map((texture, index) => ({ texture, index }))
    .filter(({ texture }) => texture.source !== undefined && imageRemap.has(texture.source))
    .map(({ texture, index }) => {
      textureRemap.set(index, textureRemap.size);
      return { ...texture, source: imageRemap.get(texture.source) };
    });

  const pbrSlots = ['baseColorTexture', 'metallicRoughnessTexture'];
  const topSlots = ['normalTexture', 'occlusionTexture', 'emissiveTexture'];

  for (const material of gltf.materials ?? []) {
    const pbr = material.pbrMetallicRoughness ?? {};

    for (const slot of pbrSlots) {
      const reference = pbr[slot];
      if (!reference) {
        continue;
      }

      if (textureRemap.has(reference.index)) {
        reference.index = textureRemap.get(reference.index);
      } else {
        delete pbr[slot];
      }
    }

    for (const slot of topSlots) {
      const reference = material[slot];
      if (!reference) {
        continue;
      }

      if (textureRemap.has(reference.index)) {
        reference.index = textureRemap.get(reference.index);
      } else {
        delete material[slot];
      }
    }
  }

  const bufferUri = gltf.buffers?.[0]?.uri;
  if (bufferUri) {
    const bufferName = path.basename(bufferUri);
    writeFileSync(path.join(target, bufferName), readFileSync(path.join(rawRoot, bufferName)));
    gltf.buffers[0].uri = bufferName;
  }

  writeFileSync(path.join(target, `${body.file}.gltf`), JSON.stringify(gltf));

  const meshNode = (gltf.nodes ?? []).find((node) => node.name?.startsWith('SuperHero'));
  const positionAccessor = gltf.accessors?.[gltf.meshes?.[meshNode?.mesh]?.primitives?.[0]?.attributes?.POSITION];
  const height = positionAccessor?.max?.[1] ?? 1.8;

  manifest[body.id] = {
    id: body.id,
    url: `/assets/characters/${body.id}/${body.file}.gltf`,
    height,
    textureBytes: bytes,
  };

  console.log(
    `[characters] ${body.id}: ${written.size} texture(s), ${(bytes / 1024).toFixed(0)} KB, height ${height.toFixed(2)}`
  );
}

const hairSourceRoot = path.join(
  projectRoot,
  'assets/raw/quaternius-universal-base-characters/extracted/Universal Base Characters[Standard]/Hairstyles/Origin at 0/glTF (Godot)'
);
const hairOutputRoot = path.join(outputRoot, 'hair');
mkdirSync(hairOutputRoot, { recursive: true });

const HAIRSTYLES = [
  { id: 'long', file: 'Hair_Long' },
  { id: 'simple_parted', file: 'Hair_SimpleParted' },
  { id: 'buzzed', file: 'Hair_Buzzed' },
  { id: 'buzzed_female', file: 'Hair_BuzzedFemale' },
  { id: 'buns', file: 'Hair_Buns' },
  { id: 'beard', file: 'Hair_Beard' },
];

manifest.hairstyles = {};

for (const style of HAIRSTYLES) {
  const source = path.join(hairSourceRoot, style.file);
  if (!existsSync(`${source}.gltf`)) {
    continue;
  }

  const gltf = JSON.parse(readFileSync(`${source}.gltf`, 'utf8'));
  delete gltf.images;
  delete gltf.textures;

  for (const material of gltf.materials ?? []) {
    material.pbrMetallicRoughness = {
      baseColorFactor: [1, 1, 1, 1],
      metallicFactor: 0,
      roughnessFactor: 0.78,
    };
    delete material.normalTexture;
    delete material.occlusionTexture;
    delete material.emissiveTexture;
  }

  const bufferUri = gltf.buffers?.[0]?.uri;
  if (bufferUri) {
    const bufferName = path.basename(bufferUri);
    writeFileSync(path.join(hairOutputRoot, bufferName), readFileSync(path.join(hairSourceRoot, bufferName)));
    gltf.buffers[0].uri = bufferName;
  }

  writeFileSync(path.join(hairOutputRoot, `${style.file}.gltf`), JSON.stringify(gltf));
  manifest.hairstyles[style.id] = {
    id: style.id,
    url: `/assets/characters/hair/${style.file}.gltf`,
  };
}

// Extract core UAL1 + UAL2 animation clips into a lightweight animation-only glTF
const ual1Path = path.join(
  projectRoot,
  'assets/raw/quaternius-universal-animation-library/extracted/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb'
);
const ual2Path = path.join(
  projectRoot,
  'assets/raw/quaternius-universal-animation-library-2/extracted/Universal Animation Library 2[Standard]/Unreal-Godot/UAL2_Standard.glb'
);
const WANTED_UAL1_CLIPS = new Set([
  'Idle_Loop',
  'Idle_Talking_Loop',
  'Sitting_Idle_Loop',
  'Sitting_Talking_Loop',
  'Walk_Loop',
  'Walk_Formal_Loop',
  'Interact',
  'Dance_Loop',
  'PickUp_Table',
  'Idle_Torch_Loop',
]);
const WANTED_UAL2_CLIPS = new Set([
  'Idle_FoldArms_Loop',
  'Idle_TalkingPhone_Loop',
  'Consume',
  'Walk_Carry_Loop',
  'Chest_Open',
  'Yes',
]);

if (existsSync(ual1Path)) {
  const glb = readFileSync(ual1Path);
  const jsonLen = glb.readUInt32LE(12);
  const src = JSON.parse(glb.toString('utf8', 20, 20 + jsonLen));
  const srcBin = glb.subarray(20 + jsonLen + 8);

  const animDir = path.join(outputRoot, 'animations');
  mkdirSync(animDir, { recursive: true });

  const outAccessors = [];
  const outBufferViews = [];
  const binChunks = [];
  let binOffset = 0;

  const copyAccessorFrom = (sourceJson, sourceBin, accIndex) => {
    const acc = sourceJson.accessors[accIndex];
    const bv = sourceJson.bufferViews[acc.bufferView];
    const compSize = acc.componentType === 5126 ? 4 : acc.componentType === 5123 ? 2 : 1;
    const typeCount =
      acc.type === 'SCALAR' ? 1 : acc.type === 'VEC3' ? 3 : acc.type === 'VEC4' ? 4 : 16;
    const elemSize = compSize * typeCount;
    const stride = bv.byteStride || elemSize;
    const start = (bv.byteOffset || 0) + (acc.byteOffset || 0);
    const outBuf = Buffer.alloc(acc.count * elemSize);

    for (let i = 0; i < acc.count; i += 1) {
      sourceBin.copy(outBuf, i * elemSize, start + i * stride, start + i * stride + elemSize);
    }

    const pad = (4 - (binOffset % 4)) % 4;
    if (pad > 0) {
      binChunks.push(Buffer.alloc(pad));
      binOffset += pad;
    }

    const newBvIndex = outBufferViews.length;
    outBufferViews.push({
      buffer: 0,
      byteOffset: binOffset,
      byteLength: outBuf.length,
    });
    binChunks.push(outBuf);
    binOffset += outBuf.length;

    const newAccIndex = outAccessors.length;
    outAccessors.push({
      bufferView: newBvIndex,
      componentType: acc.componentType,
      count: acc.count,
      type: acc.type,
      ...(acc.min ? { min: acc.min } : {}),
      ...(acc.max ? { max: acc.max } : {}),
    });

    return newAccIndex;
  };

  const outNodes = (src.nodes ?? []).map((node) => {
    const clean = { name: node.name };
    if (node.children) clean.children = node.children;
    if (node.translation) clean.translation = node.translation;
    if (node.rotation) clean.rotation = node.rotation;
    if (node.scale) clean.scale = node.scale;
    return clean;
  });
  const nodeIndexByName = new Map(outNodes.map((node, index) => [node.name, index]));

  const outAnimations = [];
  for (const anim of src.animations ?? []) {
    if (!WANTED_UAL1_CLIPS.has(anim.name)) {
      continue;
    }
    const samplers = anim.samplers.map((sampler) => ({
      input: copyAccessorFrom(src, srcBin, sampler.input),
      output: copyAccessorFrom(src, srcBin, sampler.output),
      interpolation: sampler.interpolation ?? 'LINEAR',
    }));
    outAnimations.push({
      name: anim.name,
      channels: anim.channels,
      samplers,
    });
  }

  if (existsSync(ual2Path)) {
    const glb2 = readFileSync(ual2Path);
    const jsonLen2 = glb2.readUInt32LE(12);
    const src2 = JSON.parse(glb2.toString('utf8', 20, 20 + jsonLen2));
    const srcBin2 = glb2.subarray(20 + jsonLen2 + 8);

    for (const anim of src2.animations ?? []) {
      if (!WANTED_UAL2_CLIPS.has(anim.name)) {
        continue;
      }
      const mappedChannels = [];
      for (const ch of anim.channels) {
        const nodeName = src2.nodes?.[ch.target?.node]?.name;
        const targetIndex = nodeIndexByName.get(nodeName);
        if (targetIndex === undefined) {
          continue;
        }
        mappedChannels.push({
          sampler: ch.sampler,
          target: { node: targetIndex, path: ch.target.path },
        });
      }
      const samplers = anim.samplers.map((sampler) => ({
        input: copyAccessorFrom(src2, srcBin2, sampler.input),
        output: copyAccessorFrom(src2, srcBin2, sampler.output),
        interpolation: sampler.interpolation ?? 'LINEAR',
      }));
      outAnimations.push({
        name: anim.name,
        channels: mappedChannels,
        samplers,
      });
    }
  }

  const animGltf = {
    asset: { version: '2.0', generator: 'dev-paradise build-character-assets' },
    scene: 0,
    scenes: src.scenes,
    nodes: outNodes,
    buffers: [{ uri: 'clips.bin', byteLength: binOffset }],
    bufferViews: outBufferViews,
    accessors: outAccessors,
    animations: outAnimations,
  };

  writeFileSync(path.join(animDir, 'clips.bin'), Buffer.concat(binChunks));
  writeFileSync(path.join(animDir, 'clips.gltf'), JSON.stringify(animGltf));
  manifest.animations = '/assets/characters/animations/clips.gltf';
  console.log(
    `[characters] animations: ${outAnimations.length} clips, ${(binOffset / 1024).toFixed(0)} KB`
  );
}

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`[characters] wrote ${manifestPath}`);
