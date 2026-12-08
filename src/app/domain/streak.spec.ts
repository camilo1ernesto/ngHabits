import { currentStreak } from './streak';

const today = '2026-12-08';

describe('currentStreak', () => {
  it.each([
    ['no completions', [], 0],
    ['only today', ['2026-12-08'], 1],
    ['three days ending today', ['2026-12-06', '2026-12-07', '2026-12-08'], 3],
    ['today not done yet, streak to yesterday', ['2026-12-06', '2026-12-07'], 2],
    ['gap breaks the streak', ['2026-12-04', '2026-12-05', '2026-12-07', '2026-12-08'], 2],
    ['last done 2 days ago', ['2026-12-06'], 0],
    ['unsorted input', ['2026-12-08', '2026-12-06', '2026-12-07'], 3],
    ['future dates ignored', ['2026-12-09', '2026-12-08'], 1],
  ])('%s', (_, completions, expected) => {
    expect(currentStreak({ completions }, today)).toBe(expected);
  });

  it('crosses month and year boundaries', () => {
    expect(currentStreak({ completions: ['2026-12-31', '2027-01-01'] }, '2027-01-01')).toBe(2);
  });
});
