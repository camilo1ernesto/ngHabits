import { Observable } from 'rxjs';
import { Habit, HabitDraft } from '../../domain/habit.model';

/**
 * Persistence contract, shaped like the future REST API (GET/POST/PUT/DELETE /habits).
 * Used as the DI token; the implementation is chosen in app.config.ts only (ADR-001).
 */
export abstract class HabitRepository {
  abstract getAll(): Observable<Habit[]>;
  abstract create(draft: HabitDraft): Observable<Habit>;
  /** Errors with HabitNotFoundError if the id does not exist (like a 404). */
  abstract update(habit: Habit): Observable<Habit>;
  /** Idempotent: deleting a missing id succeeds. */
  abstract delete(id: string): Observable<void>;
}

export class HabitNotFoundError extends Error {
  constructor(readonly id: string) {
    super(`Habit not found: ${id}`);
    this.name = 'HabitNotFoundError';
  }
}
