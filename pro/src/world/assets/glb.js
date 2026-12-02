import { readFileSync } from 'node:fs';

const GLB_MAGIC = 0x46546c67;
const CHUNK_TYPE_JSON = 0x4e4f534a;

export function readGlbAnimationNames(filePath) {
  const buffer = readFileSync(filePath);

  if (buffer.readUInt32LE(0) !== GLB_MAGIC) {
    throw new Error(`${filePath} is not a glTF binary file`);
  }

  let offset = 12;
  while (offset < buffer.length) {
    const chunkLength = buffer.readUInt32LE(offset);
    const chunkType = buffer.readUInt32LE(offset + 4);

    if (chunkType === CHUNK_TYPE_JSON) {
      const json = JSON.parse(buffer.toString('utf8', offset + 8, offset + 8 + chunkLength));
      return (json.animations ?? []).map((animation) => animation.name).filter(Boolean);
    }

    offset += 8 + chunkLength + ((4 - (chunkLength % 4)) % 4);
  }

  return [];
}
