import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, firstValueFrom } from 'rxjs';
import { HabitRepository } from '../../core/data/habit.repository';
import { DateKey, isFutureKey, todayKey } from '../../domain/date.utils';
import { Habit, HabitDraft, HabitFilter } from '../../domain/habit.model';
import { isDoneOn, matchesFilter, toggleCompletion } from '../../domain/habit.rules';

/**
 * Feature state (signals) and actions. Updates are pessimistic: state changes only after
 * the repository succeeds. Actions resolve to true on success, false on failure (see `error`).
 */
@Injectable({ providedIn: 'root' })
export class HabitStore {
  private readonly repo = inject(HabitRepository);

  private readonly _habits = signal<Habit[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly habits = this._habits.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly filter = signal<HabitFilter>('all');
  readonly search = signal('');
  readonly today = signal<DateKey>(todayKey());

  readonly visibleHabits = computed(() =>
    this._habits().filter((h) => matchesFilter(h, this.filter(), this.search(), this.today())),
  );

  isDoneToday(habit: Habit): boolean {
    return isDoneOn(habit, this.today());
  }

  load(): Promise<boolean> {
    return this.run(this.repo.getAll(), (habits) => this._habits.set(habits));
  }

  add(draft: HabitDraft): Promise<boolean> {
    return this.run(this.repo.create(draft), (h) => this._habits.update((list) => [...list, h]));
  }

  edit(habit: Habit): Promise<boolean> {
    return this.run(this.repo.update(habit), (saved) => this.replace(saved));
  }

  remove(id: string): Promise<boolean> {
    return this.run(this.repo.delete(id), () => this._habits.update((list) => list.filter((h) => h.id !== id)));
  }

  /** Marks/unmarks a habit as done on `day` (default today). Future days are rejected (FR-08). */
  toggle(id: string, day: DateKey = this.today()): Promise<boolean> {
    const habit = this._habits().find((h) => h.id === id);
    if (!habit) return this.fail('Habit not found');
    if (isFutureKey(day, new Date())) return this.fail('Cannot log a future date');
    return this.edit(toggleCompletion(habit, day));
  }

  clearError(): void {
    this._error.set(null);
  }

  private replace(saved: Habit): void {
    this._habits.update((list) => list.map((h) => (h.id === saved.id ? saved : h)));
  }

  private async run<T>(call: Observable<T>, onSuccess: (value: T) => void): Promise<boolean> {
    this._loading.set(true);
    this._error.set(null);
    try {
      onSuccess(await firstValueFrom(call, { defaultValue: undefined as T }));
      return true;
    } catch (e) {
      this._error.set(e instanceof Error ? e.message : 'Unexpected error');
      return false;
    } finally {
      this._loading.set(false);
    }
  }

  private fail(message: string): Promise<boolean> {
    this._error.set(message);
    return Promise.resolve(false);
  }
}
