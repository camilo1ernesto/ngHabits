import { ChangeDetectionStrategy, Component, OnInit, inject, signal, viewChild } from '@angular/core';
import { Habit, HabitDraft } from '../../domain/habit.model';
import { HabitFilter } from './components/habit-filter';
import { HabitForm } from './components/habit-form';
import { HabitList } from './components/habit-list';
import { HabitStore } from './habit.store';

/** Container: the only component that talks to HabitStore. */
@Component({
  selector: 'app-habits-page',
  imports: [HabitForm, HabitList, HabitFilter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-labelledby="form-title">
      <h2 id="form-title">{{ editing() ? 'Edit habit' : 'New habit' }}</h2>
      <app-habit-form [habit]="editing()" [busy]="store.loading()"
                      (saved)="save($event)" (cancelled)="editing.set(null)" />
    </section>

    @if (store.error(); as error) {
      <p class="error" role="alert">
        {{ error }} <button type="button" (click)="store.clearError()">Dismiss</button>
      </p>
    }

    <section aria-labelledby="list-title">
      <h2 id="list-title">Habits</h2>
      <app-habit-filter [(filter)]="store.filter" [(search)]="store.search" />
      <app-habit-list [habits]="store.visibleHabits()" [today]="store.today()" [busy]="store.loading()"
                      [emptyMessage]="store.habits().length ? 'No habits match the filter.' : 'No habits yet. Add one above.'"
                      (toggled)="store.toggle($event)" (dayToggled)="store.toggle($event.id, $event.day)" (edited)="editing.set($event)" (deleted)="remove($event)" />
    </section>
  `,
  styles: `
    section { margin-bottom: 1.5rem; }
    .error { color: #b00020; }
  `,
})
export class HabitsPage implements OnInit {
  protected readonly store = inject(HabitStore);
  protected readonly editing = signal<Habit | null>(null);
  private readonly form = viewChild.required(HabitForm);

  ngOnInit(): void {
    void this.store.load();
  }

  async save(draft: HabitDraft): Promise<void> {
    const current = this.editing();
    const ok = current
      ? await this.store.edit({ ...current, ...draft, frequency: draft.frequency, reminderTime: draft.reminderTime })
      : await this.store.add(draft);
    if (!ok) return;
    this.editing.set(null);
    this.form().reset();
  }

  async remove(habit: Habit): Promise<void> {
    if (!confirm(`Delete "${habit.name}" and its history?`)) return;
    await this.store.remove(habit.id);
    if (this.editing()?.id === habit.id) this.editing.set(null);
  }
}
