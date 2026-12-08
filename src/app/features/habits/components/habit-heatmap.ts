import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { DateKey, lastNDays } from '../../../domain/date.utils';
import { Habit } from '../../../domain/habit.model';

/**
 * Last-N-days completion grid (FR-13). Each cell is a button, so clicking a past day
 * logs/unlogs it (FR-08). Future days are never shown.
 */
@Component({
  selector: 'app-habit-heatmap',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="heatmap" role="group" [attr.aria-label]="'Last ' + days() + ' days for ' + habit().name">
      @for (cell of cells(); track cell.day) {
        <button type="button" class="cell" [class.done]="cell.done" [class.today]="cell.day === today()"
                [disabled]="busy()" [attr.aria-pressed]="cell.done"
                [attr.aria-label]="cell.day + (cell.done ? ' done' : ' not done')" [title]="cell.day"
                (click)="dayToggled.emit(cell.day)"></button>
      }
    </div>
  `,
  styles: `
    .heatmap { display: grid; grid-template-columns: repeat(15, 14px); gap: 3px; }
    .cell { width: 14px; height: 14px; padding: 0; border: 0; border-radius: 3px; background: #ebedf0; cursor: pointer; }
    .cell.done { background: #2e7d32; }
    .cell.today { outline: 1px solid #333; outline-offset: 1px; }
    .cell:focus-visible { outline: 2px solid #1565c0; }
  `,
})
export class HabitHeatmap {
  readonly habit = input.required<Habit>();
  readonly today = input.required<DateKey>();
  readonly days = input(30);
  readonly busy = input(false);
  readonly dayToggled = output<DateKey>();

  readonly cells = computed(() => {
    const done = new Set(this.habit().completions);
    return lastNDays(this.today(), this.days()).map((day) => ({ day, done: done.has(day) }));
  });
}
