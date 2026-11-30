import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  ALLOWED_LICENSES,
  ASSET_CATEGORIES,
  ASSET_STATUSES,
  loadManifest,
  parseManifest,
  validateManifest,
} from '@/world/assets/manifest';

const projectRoot = process.cwd();

const PLAN_COUNTS = {
  CHR: 7,
  ANM: 22,
  FRN: 26,
  NAT: 17,
  PRP: 12,
  ENV: 4,
  FX: 7,
  AUD: 3,
};

const manifestPath = path.join(projectRoot, 'src', 'world', 'assets', 'manifest.json');

const readManifest = () => {
  if (!existsSync(manifestPath)) {
    return { assets: [] };
  }
  return JSON.parse(readFileSync(manifestPath, 'utf8'));
};

const entries = readManifest().assets;

describe('world asset manifest', () => {
  it('rejects an asset with no license field', () => {
    expect(() =>
      parseManifest({ version: 1, assets: [{ id: 'CHR-001', name: 'Generic Character' }] })
    ).toThrow(/license/i);
  });

  it('rejects an asset with a blank license field', () => {
    expect(() =>
      parseManifest({ version: 1, assets: [{ id: 'CHR-001', license: '   ' }] })
    ).toThrow(/license/i);
  });

  it('accepts an asset that declares a license', () => {
    const entries = [{ id: 'CHR-001', license: 'CC0-1.0' }];
    expect(loadManifest(entries)).toEqual(entries);
  });

  it('reports one error per invalid entry', () => {
    expect(validateManifest([{ id: 'CHR-001' }, { id: 'CHR-002' }])).toHaveLength(2);
  });

  it('reports a non-object entry', () => {
    expect(validateManifest(['CHR-001'])).toHaveLength(1);
  });

  it('rejects an entry with no source_url', () => {
    const errors = validateManifest([{ id: 'CHR-001', license: 'CC0-1.0', author: 'Kenney' }]);
    expect(errors.join(' ')).toMatch(/source_url/i);
  });

  it('rejects an entry with no author', () => {
    const errors = validateManifest([
      { id: 'CHR-001', license: 'CC0-1.0', source_url: 'https://example.com' },
    ]);
    expect(errors.join(' ')).toMatch(/author/i);
  });

  it('rejects a license outside the allowed set', () => {
    const errors = validateManifest([
      {
        id: 'CHR-001',
        license: 'GPL-3.0-only',
        author: 'Kenney',
        source_url: 'https://example.com',
      },
    ]);
    expect(errors.join(' ')).toMatch(/license/i);
  });

  it('accepts every allowed license', () => {
    for (const license of ALLOWED_LICENSES) {
      const errors = validateManifest([
        {
          id: 'CHR-001',
          license,
          author: 'Kenney',
          source_url: 'https://example.com',
          name: 'Generic',
          category: 'CHR',
          zone: 'entrance',
          pack: 'pack',
          pack_version: '1',
          license_url: 'https://example.com/license',
          retrieved_on: '2026-11-30',
          files: { raw: null, processed: null },
          triangles: null,
          texture_px: null,
          status: 'planned',
        },
      ]);
      expect(errors).toEqual([]);
    }
  });

  it('rejects a status outside the allowed set', () => {
    const errors = validateManifest([
      {
        id: 'CHR-001',
        license: 'CC0-1.0',
        author: 'Kenney',
        source_url: 'https://example.com',
        status: 'maybe',
      },
    ]);
    expect(errors.join(' ')).toMatch(/status/i);
  });

  it('rejects a category outside the allowed set', () => {
    const errors = validateManifest([
      {
        id: 'CHR-001',
        license: 'CC0-1.0',
        author: 'Kenney',
        source_url: 'https://example.com',
        category: 'WPN',
      },
    ]);
    expect(errors.join(' ')).toMatch(/category/i);
  });

  it('reports every allowed category and status exactly once', () => {
    expect(new Set(ASSET_CATEGORIES).size).toBe(ASSET_CATEGORIES.length);
    expect(new Set(ASSET_STATUSES).size).toBe(ASSET_STATUSES.length);
    expect(ASSET_CATEGORIES).toContain('CHR');
    expect(ASSET_STATUSES).toContain('sourced');
  });

  it('ships a manifest file', () => {
    expect(existsSync(manifestPath)).toBe(true);
  });

  it('validates the shipped manifest without errors', () => {
    expect(validateManifest(entries)).toEqual([]);
  });

  it('uses every planned asset id exactly once', () => {
    const ids = entries.map((entry) => entry.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);

    const counts = ids.reduce((accumulator, id) => {
      const category = id.slice(0, id.indexOf('-'));
      accumulator[category] = (accumulator[category] ?? 0) + 1;
      return accumulator;
    }, {});
    expect(counts).toEqual(PLAN_COUNTS);
  });

  it('gives every asset an id in the three letter and three digit format', () => {
    for (const entry of entries) {
      expect(entry.id).toMatch(/^(CHR|ANM|FRN|NAT|PRP|ENV|FX|AUD)-\d{3}$/);
    }
  });

  it('points every raw file at a path that exists on disk', () => {
    const missing = [];

    for (const entry of entries) {
      const raw = entry.files?.raw;
      const files = Array.isArray(raw) ? raw : raw ? [raw] : [];
      for (const file of files) {
        if (!existsSync(path.join(projectRoot, file))) {
          missing.push(`${entry.id} -> ${file}`);
        }
      }
    }

    expect(missing).toEqual([]);
  });

  it('marks every asset with a planned clip as either mapped or procedural', () => {
    for (const entry of entries.filter((item) => item.category === 'ANM')) {
      const hasClip = typeof entry.clip === 'string' && entry.clip.length > 0;
      const hasFallback = typeof entry.fallback === 'string' && entry.fallback.length > 0;
      expect(hasClip || hasFallback).toBe(true);
    }
  });
});
