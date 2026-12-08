import { DateKey, addDays } from './date.utils';
import { Habit } from './habit.model';

/**
 * Current streak: consecutive days done, ending today. If today is not done yet, the streak
 * ending yesterday still counts (the day is not over), so it does not reset to 0 in the morning.
 */
export function currentStreak(habit: Pick<Habit, 'completions'>, today: DateKey): number {
  const done = new Set(habit.completions);
  let day = done.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (done.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}
