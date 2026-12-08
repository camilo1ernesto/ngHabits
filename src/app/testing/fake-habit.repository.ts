import { Observable, of, throwError } from 'rxjs';
import { HabitNotFoundError, HabitRepository } from '../core/data/habit.repository';
import { Habit, HabitDraft } from '../domain/habit.model';

/** Synchronous in-memory repository for tests. Set `failNext` to simulate an API error. */
export class FakeHabitRepository extends HabitRepository {
  habits: Habit[] = [];
  failNext = false;
  private seq = 0;

  getAll(): Observable<Habit[]> {
    return this.run(() => [...this.habits]);
  }

  create(draft: HabitDraft): Observable<Habit> {
    return this.run(() => {
      const habit: Habit = { ...draft, id: `h${++this.seq}`, createdAt: '2026-12-01T00:00:00Z', completions: [] };
      this.habits = [...this.habits, habit];
      return habit;
    });
  }

  update(habit: Habit): Observable<Habit> {
    return this.run(() => {
      if (!this.habits.some((h) => h.id === habit.id)) throw new HabitNotFoundError(habit.id);
      this.habits = this.habits.map((h) => (h.id === habit.id ? habit : h));
      return habit;
    });
  }

  delete(id: string): Observable<void> {
    return this.run(() => {
      this.habits = this.habits.filter((h) => h.id !== id);
    });
  }

  private run<T>(op: () => T): Observable<T> {
    if (this.failNext) {
      this.failNext = false;
      return throwError(() => new Error('Simulated API failure'));
    }
    try {
      return of(op());
    } catch (e) {
      return throwError(() => e);
    }
  }
}
