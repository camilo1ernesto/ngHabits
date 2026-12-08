export type Frequency = { type: 'daily' } | { type: 'weekly'; timesPerWeek: number };

export interface Habit {
  readonly id: string;
  readonly name: string;
  readonly frequency?: Frequency;
  /** 'HH:mm' — stored and displayed only (FR-11). */
  readonly reminderTime?: string;
  /** ISO timestamp. */
  readonly createdAt: string;
  /** Unique local day keys, 'YYYY-MM-DD'. */
  readonly completions: readonly string[];
}

export type HabitDraft = Pick<Habit, 'name' | 'frequency' | 'reminderTime'>;

export type HabitFilter = 'all' | 'done' | 'pending';
