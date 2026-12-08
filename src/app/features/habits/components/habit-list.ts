import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DateKey } from '../../../domain/date.utils';
import { Habit } from '../../../domain/habit.model';
import { isDoneOn } from '../../../domain/habit.rules';
import { currentStreak } from '../../../domain/streak';
import { HabitHeatmap } from './habit-heatmap';

/** Presentational list. Emits intents; the container decides what to do. */
@Component({
  selector: 'app-habit-list',
  imports: [HabitHeatmap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (habits().length === 0) {
      <p class="empty">{{ emptyMessage() }}</p>
    } @else {
      <ul class="habit-list">
        @for (habit of habits(); track habit.id) {
          @let done = isDone(habit);
          <li [class.done]="done">
            <label class="toggle">
              <input type="checkbox" [checked]="done" [disabled]="busy()"
                     (change)="toggled.emit(habit.id)" />
              <span class="name">{{ habit.name }}</span>
            </label>
            @let streak = streakOf(habit);
            @if (streak > 0) {
              <span class="streak" [attr.aria-label]="streak + ' day streak'">🔥 {{ streak }}</span>
            }
            <span class="meta">
              {{ frequencyLabel(habit) }}
              @if (habit.reminderTime) { · ⏰ {{ habit.reminderTime }} }
            </span>
            <button type="button" (click)="edited.emit(habit)" [attr.aria-label]="'Edit ' + habit.name">Edit</button>
            <button type="button" (click)="deleted.emit(habit)" [disabled]="busy()"
                    [attr.aria-label]="'Delete ' + habit.name">Delete</button>
            <app-habit-heatmap class="heatmap-row" [habit]="habit" [today]="today()" [busy]="busy()"
                               (dayToggled)="dayToggled.emit({ id: habit.id, day: $event })" />
          </li>
        }
      </ul>
    }
  `,
  styles: `
    .habit-list { list-style: none; padding: 0; display: grid; gap: .5rem; }
    li { display: flex; flex-wrap: wrap; gap: .75rem; align-items: center; padding: .5rem .75rem; border: 1px solid #ddd; border-radius: 6px; }
    li.done .name { text-decoration: line-through; color: #2e7d32; }
    .toggle { display: flex; gap: .5rem; align-items: center; flex: 1; cursor: pointer; }
    .meta { color: #666; font-size: .875rem; }
    .empty { color: #666; }
    .heatmap-row { flex-basis: 100%; }
    .streak { font-weight: 600; color: #e65100; }
  `,
})
export class HabitList {
  readonly habits = input.required<Habit[]>();
  readonly today = input.required<DateKey>();
  readonly busy = input(false);
  readonly emptyMessage = input('No habits yet. Add one above.');
  readonly toggled = output<string>();
  readonly dayToggled = output<{ id: string; day: DateKey }>();
  readonly edited = output<Habit>();
  readonly deleted = output<Habit>();

  frequencyLabel({ frequency: f }: Habit): string {
    if (!f) return '';
    return f.type === 'daily' ? 'Daily' : `${f.timesPerWeek}× / week`;
  }

  streakOf(habit: Habit): number {
    return currentStreak(habit, this.today());
  }

  isDone(habit: Habit): boolean {
    return isDoneOn(habit, this.today());
  }
}
