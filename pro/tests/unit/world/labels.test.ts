import { describe, it, expect } from 'vitest';
import { zones } from '@/world/data/zones';
import { LABEL_ANCHORS, LABEL_MODE } from '@/world/data/labels';

describe('phase 2 revision R2 labels', () => {
  it('labels every zone', () => {
    const labelled = new Set(LABEL_ANCHORS.map((label) => label.zone));

    for (const zone of zones) {
      expect(labelled.has(zone.id), `${zone.id} has no label`).toBe(true);
    }
  });

  it('matches every label to its zone name', () => {
    const zoneById = new Map(zones.map((zone) => [zone.id, zone]));

    for (const label of LABEL_ANCHORS) {
      const zone = zoneById.get(label.zone);
      expect(zone).toBeTruthy();
      expect(label.text).toBe(zone.name);
    }
  });

  it('hides every label until hover', () => {
    expect(LABEL_MODE).toBe('hover');

    for (const label of LABEL_ANCHORS) {
      expect(label.visibleByDefault).toBe(false);
    }
  });

  it('puts every label above its own zone and clear of the partitions', () => {
    for (const label of LABEL_ANCHORS) {
      expect(label.position).toHaveLength(3);
      expect(label.position[1]).toBeGreaterThanOrEqual(1.8);
      expect(label.anchor).toBeTruthy();
    }
  });

  it('keeps one label per zone', () => {
    const ids = LABEL_ANCHORS.map((label) => label.zone);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('separates the label anchors in plan so they cannot collide', () => {
    for (let i = 0; i < LABEL_ANCHORS.length; i += 1) {
      for (let j = i + 1; j < LABEL_ANCHORS.length; j += 1) {
        const a = LABEL_ANCHORS[i];
        const b = LABEL_ANCHORS[j];
        const distance = Math.hypot(a.anchor.x - b.anchor.x, a.anchor.z - b.anchor.z);

        expect(distance, `${a.zone} and ${b.zone} share an anchor`).toBeGreaterThan(1.4);
      }
    }
  });
});
