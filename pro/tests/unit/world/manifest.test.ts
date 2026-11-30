import { describe, it, expect } from 'vitest';
import { loadManifest, parseManifest, validateManifest } from '@/world/assets/manifest';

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
});
