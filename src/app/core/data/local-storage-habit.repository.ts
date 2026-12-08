import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable, defer, delay, of, throwError } from 'rxjs';
import { Habit, HabitDraft } from '../../domain/habit.model';
import { HabitNotFoundError, HabitRepository } from './habit.repository';

export const HABITS_STORAGE_KEY = 'habit-tracker.v1';

/** Simulated network latency (ms) so the app behaves as it will with a real API. */
export const REPOSITORY_LATENCY_MS = new InjectionToken<number>('REPOSITORY_LATENCY_MS', {
  providedIn: 'root',
  factory: () => 150,
});

@Injectable()
export class LocalStorageHabitRepository extends HabitRepository {
  private readonly latency = inject(REPOSITORY_LATENCY_MS);

  getAll(): Observable<Habit[]> {
    return this.respond(() => of(this.read()));
  }

  create(draft: HabitDraft): Observable<Habit> {
    return this.respond(() => {
      const habit: Habit = {
        ...draft,
        name: draft.name.trim(),
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        completions: [],
      };
      this.write([...this.read(), habit]);
      return of(habit);
    });
  }

  update(habit: Habit): Observable<Habit> {
    return this.respond(() => {
      const habits = this.read();
      if (!habits.some((h) => h.id === habit.id)) {
        return throwError(() => new HabitNotFoundError(habit.id));
      }
      const saved: Habit = { ...habit, completions: [...new Set(habit.completions)].sort() };
      this.write(habits.map((h) => (h.id === habit.id ? saved : h)));
      return of(saved);
    });
  }

  delete(id: string): Observable<void> {
    return this.respond(() => {
      this.write(this.read().filter((h) => h.id !== id));
      return of(undefined);
    });
  }

  /** Runs the operation lazily on subscribe (like HTTP) and applies latency. */
  private respond<T>(op: () => Observable<T>): Observable<T> {
    return defer(op).pipe(delay(this.latency));
  }

  /** Missing or corrupt storage falls back to an empty list (NFR-05). */
  private read(): Habit[] {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(HABITS_STORAGE_KEY) ?? '[]');
      return Array.isArray(parsed) ? (parsed as Habit[]) : [];
    } catch {
      return [];
    }
  }

  private write(habits: Habit[]): void {
    localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits));
  }
}
