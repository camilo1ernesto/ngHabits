import { addDays, fromDateKey, isFutureKey, lastNDays, toDateKey, todayKey } from './date.utils';

describe('date.utils', () => {
  it('formats local dates with zero padding', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('uses local time, not UTC, near midnight', () => {
    expect(toDateKey(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
  });

  it('todayKey uses the given clock', () => {
    expect(todayKey(new Date(2026, 11, 8, 10))).toBe('2026-12-08');
  });

  it('round-trips through fromDateKey', () => {
    expect(toDateKey(fromDateKey('2026-02-28'))).toBe('2026-02-28');
  });

  it.each([
    ['2026-12-31', 1, '2027-01-01'],
    ['2026-03-01', -1, '2026-02-28'],
    ['2028-02-28', 1, '2028-02-29'],
    ['2026-12-08', 0, '2026-12-08'],
  ])('addDays(%s, %i) = %s', (key, days, expected) => {
    expect(addDays(key, days)).toBe(expected);
  });

  it('detects future keys', () => {
    const now = new Date(2026, 11, 8);
    expect(isFutureKey('2026-12-09', now)).toBe(true);
    expect(isFutureKey('2026-12-08', now)).toBe(false);
    expect(isFutureKey('2026-12-07', now)).toBe(false);
  });

  it('lastNDays returns n keys ending today, oldest first', () => {
    const days = lastNDays('2026-01-02', 4);
    expect(days).toEqual(['2025-12-30', '2025-12-31', '2026-01-01', '2026-01-02']);
    expect(lastNDays('2026-12-08', 30)).toHaveLength(30);
  });
});
