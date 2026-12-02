import { describe, expect, it } from 'vitest';
import { roster } from '../../../src/world/characters/roster';
import { teamMembers } from '../../../src/data/teamMembers';
import manifest from '../../../src/world/assets/manifest.json';
import { isWorldFooterEnabled, WORLD_FOOTER_ENABLED } from '../../../src/world/data/featureFlags';

describe('Phase 7 content integration and credits', () => {
  it('resolves every character slug to an existing team profile', () => {
    const slugs = new Set(teamMembers.map((member) => member.slug));
    for (const character of roster) {
      expect(slugs.has(character.id)).toBe(true);
    }
  });

  it('includes license, author, and source URL on every manifest entry for credits', () => {
    expect(manifest.assets.length).toBeGreaterThan(0);
    for (const asset of manifest.assets) {
      expect(asset.author).toBeTruthy();
      expect(asset.license).toBeTruthy();
      expect(asset.source_url).toBeTruthy();
    }
  });

  it('keeps the world footer flag disabled by default and enables when set', () => {
    expect(WORLD_FOOTER_ENABLED).toBe(false);
    expect(isWorldFooterEnabled(undefined)).toBe(false);
    expect(isWorldFooterEnabled('false')).toBe(false);
    expect(isWorldFooterEnabled('true')).toBe(true);
  });
});
