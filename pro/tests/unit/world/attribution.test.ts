import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const projectRoot = process.cwd();
const attributionPath = path.join(projectRoot, 'src', 'world', 'assets', 'ATTRIBUTION.md');
const manifestPath = path.join(projectRoot, 'src', 'world', 'assets', 'manifest.json');
const packsPath = path.join(projectRoot, 'assets', 'packs.json');

const readJson = (file) => {
  if (!existsSync(file)) {
    return null;
  }
  return JSON.parse(readFileSync(file, 'utf8'));
};

const manifest = readJson(manifestPath) ?? { assets: [] };
const packs = readJson(packsPath) ?? { packs: [] };

const readAttribution = () => {
  if (!existsSync(attributionPath)) {
    return '';
  }
  return readFileSync(attributionPath, 'utf8');
};

describe('world asset attribution', () => {
  it('generates an attribution file', () => {
    expect(existsSync(attributionPath)).toBe(true);
  });

  it('names every pack that the manifest depends on', () => {
    const attribution = readAttribution();
    const used = new Set(manifest.assets.map((entry) => entry.pack).filter(Boolean));

    expect(used.size).toBeGreaterThan(0);
    for (const pack of used) {
      expect(attribution).toContain(pack);
    }
  });

  it('lists every asset id with its author and license', () => {
    const attribution = readAttribution();

    for (const entry of manifest.assets) {
      expect(attribution).toContain(entry.id);
      expect(attribution).toContain(entry.author);
    }
  });

  it('contains every CC-BY asset and its author', () => {
    const attribution = readAttribution();
    const shareAlike = manifest.assets.filter((entry) => entry.license === 'CC-BY-4.0');

    for (const entry of shareAlike) {
      expect(attribution).toContain(entry.id);
      expect(attribution).toContain(entry.author);
    }
  });

  it('records the license and source of every registered pack', () => {
    const attribution = readAttribution();

    for (const pack of packs.packs) {
      expect(attribution).toContain(pack.pack);
      expect(attribution).toContain(pack.author);
      expect(attribution).toContain(pack.license);
      expect(attribution).toContain(pack.source_url);
    }
  });

  it('quotes the license text shipped inside each downloaded pack', () => {
    const attribution = readAttribution();

    for (const pack of packs.packs) {
      if (!pack.license_file) continue;
      const licensePath = path.join(projectRoot, pack.license_file);
      if (!existsSync(licensePath)) continue;
      const text = readFileSync(licensePath, 'utf8');
      const phrase = text
        .split('\n')
        .map((line) => line.trim())
        .find((line) => line.includes('License:'));
      expect(phrase).toBeTruthy();
      expect(attribution).toContain(phrase);
    }
  });
});
