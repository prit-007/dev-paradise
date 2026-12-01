import { describe, it, expect } from 'vitest';
import { zones } from '@/world/data/zones';
import { LABEL_ANCHORS } from '@/world/data/labels';

describe('phase 2 revision labels', () => {
  it('labels every zone and the entrance', () => {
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

  it('gives every label an upright anchor above its zone', () => {
    for (const label of LABEL_ANCHORS) {
      expect(label.position).toHaveLength(3);
      expect(label.position[1]).toBeGreaterThan(1);
      expect(label.anchor).toBeTruthy();
    }
  });

  it('has one label per zone', () => {
    const ids = LABEL_ANCHORS.map((label) => label.zone);

    expect(new Set(ids).size).toBe(ids.length);
  });
});
