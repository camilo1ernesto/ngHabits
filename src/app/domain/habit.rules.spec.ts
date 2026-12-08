import { Habit } from './habit.model';
import { isDoneOn, matchesFilter, toggleCompletion } from './habit.rules';

const habit = (name: string, completions: string[] = []): Habit => ({ id: name, name, createdAt: '', completions });
const today = '2026-12-08';

describe('habit.rules', () => {
  it('toggles a completion on and off without mutating', () => {
    const h = habit('Read', ['2026-12-01']);
    const on = toggleCompletion(h, today);
    expect(on.completions).toEqual(['2026-12-01', today]);
    expect(h.completions).toEqual(['2026-12-01']);
    expect(toggleCompletion(on, today).completions).toEqual(['2026-12-01']);
    expect(isDoneOn(on, today)).toBe(true);
  });

  it.each([
    ['all', '', true, true],
    ['done', '', true, false],
    ['pending', '', false, true],
    ['all', 'REA', true, false],
    ['all', '  ', true, true],
  ] as const)('filter=%s search="%s"', (filter, search, readMatch, runMatch) => {
    expect(matchesFilter(habit('Read', [today]), filter, search, today)).toBe(readMatch);
    expect(matchesFilter(habit('Run'), filter, search, today)).toBe(runMatch);
  });
});
