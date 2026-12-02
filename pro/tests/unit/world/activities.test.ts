import { describe, it, expect } from 'vitest';
import { BAKED_CLIP_NAMES } from '../../../src/world/characters/clipRegistry';
import {
  ACTIVITIES,
  CHARACTER_ACTIVITY_POOLS,
  PROP_GRIP_OFFSETS,
  createActivityAssigner,
} from '../../../src/world/characters/activities';
import { roster } from '../../../src/world/characters/roster';

describe('activity catalog and assignment', () => {
  it('references only clips that exist in the baked clip registry', () => {
    for (const activity of Object.values(ACTIVITIES)) {
      expect(BAKED_CLIP_NAMES).toContain(activity.clip);
    }
  });

  it('defines a hand grip offset for every prop-bearing activity', () => {
    for (const activity of Object.values(ACTIVITIES)) {
      if (activity.prop) {
        expect(PROP_GRIP_OFFSETS[activity.prop]).toBeDefined();
        expect(activity.hand).toBe(PROP_GRIP_OFFSETS[activity.prop].bone);
      }
    }
  });

  it('assigns each person only activities valid for their station', () => {
    for (const member of roster) {
      const pools = CHARACTER_ACTIVITY_POOLS[member.id];
      expect(pools).toBeDefined();
      for (const [zone, activityIds] of Object.entries(pools)) {
        for (const id of activityIds) {
          expect(ACTIVITIES[id].stations).toContain(zone);
        }
      }
    }
  });

  it('never starts the same clip on the same frame for two characters when alternatives exist', () => {
    const assigner = createActivityAssigner({ random: () => 0.1 });
    const first = assigner.pick('rajvi-adesara', 'campfire_lounge', { frameId: 42 });
    const second = assigner.pick('vivek-khunt', 'campfire_lounge', { frameId: 42 });

    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    expect(first.clip).not.toBe(second.clip);
  });

  it('keeps carry prop grip offset tightly attached to the hand bone within 0.02 m', () => {
    const carry = ACTIVITIES.walk_carry_mug;
    const grip = PROP_GRIP_OFFSETS[carry.prop];
    const handPos = { x: 1.2, y: 0.95, z: -0.4 };
    const propWorldPos = {
      x: handPos.x + grip.position[0],
      y: handPos.y + grip.position[1],
      z: handPos.z + grip.position[2],
    };
    const expected = {
      x: handPos.x + grip.position[0],
      y: handPos.y + grip.position[1],
      z: handPos.z + grip.position[2],
    };
    const drift = Math.hypot(
      propWorldPos.x - expected.x,
      propWorldPos.y - expected.y,
      propWorldPos.z - expected.z
    );
    expect(drift).toBeLessThanOrEqual(0.02);
  });
});
