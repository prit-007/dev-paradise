import { describe, it, expect } from 'vitest';
import { roster, ROSTER_IDS } from '@/world/characters/roster';
import { stationById } from '@/world/data/stations';
import manifestFile from '@/world/assets/manifest.json';

const manifest = manifestFile.assets;

const animationClips = new Set(
  manifest
    .filter((entry) => entry.category === 'ANM' && entry.clip)
    .map((entry) => entry.clip as string)
);

describe('character roster', () => {
  it('has one entry per team member', () => {
    expect(ROSTER_IDS).toEqual([
      'rajvi-adesara',
      'vivek-khunt',
      'bhargav-bhagiya',
      'meet-parekh',
      'samarth-mehta',
      'nilay-dhandhukiya',
      'prit-vasani',
    ]);
    expect(roster).toHaveLength(7);
  });

  it('references a station that exists', () => {
    for (const character of roster) {
      expect(stationById.has(character.station), `${character.id} has no station`).toBe(true);
    }
  });

  it('gives no two characters the same palette and prop combination', () => {
    const signatures = roster.map(
      (character) =>
        `${character.palette.shirt}|${character.palette.hair}|${character.palette.skin}|${character.prop.type}`
    );

    expect(new Set(signatures).size).toBe(signatures.length);
  });

  it('includes the guitar, the RGB backlight strip, and the server rack', () => {
    const propTypes = roster.map((character) => character.prop.type);

    expect(propTypes).toContain('guitar');
    expect(propTypes).toContain('rgb_strip');
    expect(propTypes).toContain('server_rack');
  });

  it('keeps a seated character in seated states only', () => {
    for (const character of roster) {
      const station = stationById.get(character.station);
      if (station.posture !== 'seated') {
        continue;
      }

      expect(character.states).toContain('work_sit');
      expect(character.states).toContain('idle_sit');
      expect(character.states).not.toContain('work_stand');
      expect(character.states).not.toContain('idle_stand');
    }
  });

  it('uses only clip names that exist in the animation audit', () => {
    for (const character of roster) {
      for (const [state, clip] of Object.entries(character.loops)) {
        expect(animationClips.has(clip), `${character.id} uses unknown clip ${clip} for ${state}`).toBe(
          true
        );
      }
    }
  });

  it('gives every character a body, a hair variant, and a skin variant', () => {
    for (const character of roster) {
      expect(['male', 'female']).toContain(character.body);
      expect(character.hair).toBeTruthy();
      expect(['light', 'dark']).toContain(character.palette.skin);
    }
  });

  it('gives every character a distinct accent colour', () => {
    const accents = roster.map((character) => character.palette.accent);

    expect(new Set(accents).size).toBe(accents.length);
  });

  it('gives every character a unique shirt, trouser, and hair combination', () => {
    const outfits = roster.map(
      (character) =>
        `${character.palette.shirt}|${character.palette.trousers}|${character.hair}:${character.palette.hair}`
    );

    expect(new Set(outfits).size).toBe(outfits.length);
  });

  it('assigns every character a named signature prop anchor', () => {
    for (const character of roster) {
      const anchor = character.heldProp?.anchor ?? character.prop.anchor;
      expect(anchor, `${character.id} has no prop anchor`).toBeTruthy();
    }
  });
});
