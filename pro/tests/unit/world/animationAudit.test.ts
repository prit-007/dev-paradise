import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { readGlbAnimationNames } from '@/world/assets/glb';

const projectRoot = process.cwd();
const hasRawAssets = existsSync(path.join(projectRoot, 'assets', 'raw'));
const auditPath = path.join(projectRoot, '..', 'docs', 'world', 'ANIMATION_AUDIT.md');

const manifestPath = path.join(projectRoot, 'src', 'world', 'assets', 'manifest.json');

const readManifest = () => {
  if (!existsSync(manifestPath)) {
    return { assets: [] };
  }
  return JSON.parse(readFileSync(manifestPath, 'utf8'));
};

const animationEntries = readManifest().assets.filter((entry) => entry.category === 'ANM');

const readAudit = () => {
  if (!existsSync(auditPath)) {
    return '';
  }
  return readFileSync(auditPath, 'utf8');
};

describe('world animation audit', () => {
  it('publishes an animation audit sheet', () => {
    expect(existsSync(auditPath)).toBe(true);
  });

  it('lists every animation asset id from the manifest', () => {
    const audit = readAudit();

    for (const entry of animationEntries) {
      expect(audit).toContain(entry.id);
    }
  });

  it.skipIf(!hasRawAssets)('lists every clip that exists inside the downloaded libraries', () => {
    const audit = readAudit();
    const libraryClips = [
      ...readGlbAnimationNames(
        path.join(
          projectRoot,
          'assets/raw/quaternius-universal-animation-library/extracted/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb'
        )
      ),
      ...readGlbAnimationNames(
        path.join(
          projectRoot,
          'assets/raw/quaternius-universal-animation-library-2/extracted/Universal Animation Library 2[Standard]/Unreal-Godot/UAL2_Standard.glb'
        )
      ),
    ];

    expect(libraryClips.length).toBeGreaterThan(0);
    for (const clip of libraryClips) {
      expect(audit).toContain(clip);
    }
  });

  it.skipIf(!hasRawAssets)('maps every animation asset to a clip that really exists', () => {
    for (const entry of animationEntries) {
      if (!entry.clip) continue;
      const file = path.join(projectRoot, entry.files.raw);
      expect(existsSync(file)).toBe(true);
      expect(readGlbAnimationNames(file)).toContain(entry.clip);
    }
  });

  it('gives every gap a chosen fallback', () => {
    const gaps = animationEntries.filter((entry) => !entry.clip);

    expect(gaps.length).toBeGreaterThan(0);
    for (const gap of gaps) {
      expect(gap.fallback).toBe('procedural');
      expect(gap.notes.length).toBeGreaterThan(0);
    }
  });

  it('names the three planned gaps in the audit sheet', () => {
    const audit = readAudit();

    expect(audit).toContain('typing');
    expect(audit).toContain('sketching');
    expect(audit).toContain('reading');
  });
});
