import { beforeEach, describe, expect, it } from 'vitest';
import {
  BUBBLE_CATALOG,
  MAX_VISIBLE_BUBBLES,
  clearBubbles,
  getActiveBubbles,
  selectBubbleForActivity,
  tickBubbles,
  tryShowBubble,
} from '@/world/ambient/bubbles';
import { rosterById } from '@/world/characters/roster';

describe('comic bubble system', () => {
  beforeEach(() => {
    clearBubbles();
  });

  it('never shows more than two bubbles at once', () => {
    expect(MAX_VISIBLE_BUBBLES).toBe(2);
    expect(tryShowBubble({ characterId: 'rajvi-adesara', activity: 'leadership_bay', nowSec: 10 })).toBe(true);
    expect(tryShowBubble({ characterId: 'vivek-khunt', activity: 'engineering_row', nowSec: 10 })).toBe(true);
    expect(tryShowBubble({ characterId: 'meet-parekh', activity: 'creative_corner', nowSec: 10 })).toBe(false);
    expect(getActiveBubbles().length).toBeLessThanOrEqual(2);
  });

  it('keeps every bubble text under six words', () => {
    for (const [activity, entries] of Object.entries(BUBBLE_CATALOG)) {
      for (const entry of entries) {
        const words = entry.text ? entry.text.trim().split(/\s+/).length : 0;
        expect(words, `${activity}: "${entry.text}"`).toBeLessThanOrEqual(6);
      }
    }
  });

  it('triggers bubbles only for matching activity and enforces 20-40s cooldown', () => {
    expect(tryShowBubble({ characterId: 'nilay-dhandhukiya', activity: 'nonexistent', nowSec: 10 })).toBe(false);
    expect(tryShowBubble({ characterId: 'nilay-dhandhukiya', activity: 'research_lab', nowSec: 10 })).toBe(true);
    tickBubbles(16);
    expect(getActiveBubbles()).toHaveLength(0);
    // Cooldown (< 20s since nowSec=10) blocks early re-trigger
    expect(tryShowBubble({ characterId: 'nilay-dhandhukiya', activity: 'research_lab', nowSec: 25 })).toBe(false);
    // After 40s max cooldown, it is allowed again
    expect(tryShowBubble({ characterId: 'nilay-dhandhukiya', activity: 'research_lab', nowSec: 55 })).toBe(true);
  });

  it('uses each character accent color on their bubbles', () => {
    for (const id of rosterById.keys()) {
      const expectedAccent = rosterById.get(id).palette.accent;
      const bubble = selectBubbleForActivity({ characterId: id, activity: 'wave_entry', seed: 3 });
      expect(bubble?.accent).toBe(expectedAccent);
    }
  });

  it('allows immediate click/tap bubble popup with force while keeping max two visible', () => {
    tryShowBubble({ characterId: 'rajvi-adesara', activity: 'leadership_bay', nowSec: 10 });
    tryShowBubble({ characterId: 'vivek-khunt', activity: 'engineering_row', nowSec: 10 });
    expect(
      tryShowBubble({ characterId: 'meet-parekh', activity: 'random_ambient', nowSec: 12, force: true, seed: 5 })
    ).toBe(true);
    expect(getActiveBubbles()).toHaveLength(2);
    expect(getActiveBubbles().some((b) => b.characterId === 'meet-parekh')).toBe(true);
  });
});
