import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { HabitFilter as Filter } from '../../../domain/habit.model';

/** Presentational status filter + name search, two-way bound via model(). */
@Component({
  selector: 'app-habit-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="filter" role="group" aria-label="Filter habits">
      @for (opt of options; track opt.value) {
        <button type="button" [attr.aria-pressed]="filter() === opt.value"
                [class.active]="filter() === opt.value" (click)="filter.set(opt.value)">
          {{ opt.label }}
        </button>
      }
      <label for="habit-search" class="sr-only">Search habits</label>
      <input #searchBox id="habit-search" type="search" placeholder="Search…"
             [value]="search()" (input)="search.set(searchBox.value)" />
    </div>
  `,
  styles: `
    .filter { display: flex; gap: .5rem; align-items: center; flex-wrap: wrap; }
    .active { font-weight: 600; outline: 2px solid currentColor; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  `,
})
export class HabitFilter {
  readonly filter = model<Filter>('all');
  readonly search = model('');
  readonly options: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'done', label: 'Done today' },
    { value: 'pending', label: 'Not done today' },
  ];
}
