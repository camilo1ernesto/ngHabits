/** A local calendar day as 'YYYY-MM-DD'. Never derived from toISOString() (UTC shift). */
export type DateKey = string;

const pad = (n: number): string => String(n).padStart(2, '0');

export function toDateKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey(now: Date = new Date()): DateKey {
  return toDateKey(now);
}

/** Parses 'YYYY-MM-DD' as a local date (midnight). */
export function fromDateKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: DateKey, days: number): DateKey {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function isFutureKey(key: DateKey, now: Date = new Date()): boolean {
  return key > todayKey(now);
}

/** The last `n` day keys ending at `today`, oldest first. */
export function lastNDays(today: DateKey, n: number): DateKey[] {
  return Array.from({ length: n }, (_, i) => addDays(today, i - n + 1));
}
