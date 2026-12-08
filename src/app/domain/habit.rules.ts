import { DateKey } from './date.utils';
import { Habit, HabitFilter } from './habit.model';

export function isDoneOn(habit: Habit, day: DateKey): boolean {
  return habit.completions.includes(day);
}

/** Returns a new habit with `day` added to or removed from its completions. */
export function toggleCompletion(habit: Habit, day: DateKey): Habit {
  const completions = isDoneOn(habit, day)
    ? habit.completions.filter((d) => d !== day)
    : [...habit.completions, day].sort();
  return { ...habit, completions };
}

export function matchesFilter(habit: Habit, filter: HabitFilter, search: string, today: DateKey): boolean {
  const term = search.trim().toLowerCase();
  if (term && !habit.name.toLowerCase().includes(term)) return false;
  if (filter === 'done') return isDoneOn(habit, today);
  if (filter === 'pending') return !isDoneOn(habit, today);
  return true;
}
