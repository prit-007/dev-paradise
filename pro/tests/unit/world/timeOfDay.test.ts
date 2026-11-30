import { describe, it, expect } from 'vitest';
import { getTimeBand } from '@/world/time/timeOfDay';

const ist = (time: string) => new Date(`2026-11-30T${time}:00+05:30`);

describe('getTimeBand', () => {
  it('returns night before 06:00 IST', () => {
    expect(getTimeBand(ist('05:59'))).toBe('night');
  });

  it('returns morning from 06:00 IST', () => {
    expect(getTimeBand(ist('06:00'))).toBe('morning');
  });

  it('returns day from 11:00 IST', () => {
    expect(getTimeBand(ist('11:00'))).toBe('day');
  });

  it('returns evening from 17:00 IST', () => {
    expect(getTimeBand(ist('17:00'))).toBe('evening');
  });

  it('returns night from 20:00 IST', () => {
    expect(getTimeBand(ist('20:00'))).toBe('night');
  });

  it('reads the hour in IST even when the timestamp is given in UTC', () => {
    expect(getTimeBand(new Date('2026-11-30T00:30:00.000Z'))).toBe('morning');
  });
});
