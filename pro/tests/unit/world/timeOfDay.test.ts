import { describe, it, expect } from 'vitest';
import { getTimeBand } from '@/world/time/timeOfDay';
import { lightingForTime } from '@/world/data/timeOfDay';

const ist = (time: string) => new Date(`2026-11-30T${time}:00+05:30`);

describe('getTimeBand', () => {
  it('returns night before 06:00 IST', () => {
    expect(getTimeBand(ist('05:59'))).toBe('night');
  });

  it('returns morning from 06:00 through 10:59 IST', () => {
    expect(getTimeBand(ist('06:00'))).toBe('morning');
    expect(getTimeBand(ist('10:59'))).toBe('morning');
  });

  it('returns day from 11:00 through 16:59 IST', () => {
    expect(getTimeBand(ist('11:00'))).toBe('day');
    expect(getTimeBand(ist('16:59'))).toBe('day');
  });

  it('returns evening from 17:00 through 19:59 IST', () => {
    expect(getTimeBand(ist('17:00'))).toBe('evening');
    expect(getTimeBand(ist('19:59'))).toBe('evening');
  });

  it('returns night from 20:00 IST', () => {
    expect(getTimeBand(ist('20:00'))).toBe('night');
  });

  it('returns weekend on Saturday or Sunday even at 14:00 IST', () => {
    expect(getTimeBand(new Date('2026-11-28T14:00:00+05:30'))).toBe('weekend');
    expect(getTimeBand(new Date('2026-11-29T14:00:00+05:30'))).toBe('weekend');
  });

  it('reads the hour in IST even when the timestamp is given in UTC', () => {
    expect(getTimeBand(new Date('2026-11-30T00:30:00.000Z'))).toBe('morning');
  });

  it('transitions campfire intensity smoothly across band boundaries', () => {
    const tBefore = new Date('2026-11-30T16:59:00+05:30');
    const tAfter = new Date('2026-11-30T17:00:00+05:30');
    const diff = Math.abs(lightingForTime(tAfter).campfire - lightingForTime(tBefore).campfire);
    expect(diff).toBeLessThan(0.05);
  });
});
