import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Habit, HabitDraft } from '../../../domain/habit.model';

type FrequencyType = 'none' | 'daily' | 'weekly';

/** Presentational create/edit form. Emits a validated HabitDraft; never touches the store. */
@Component({
  selector: 'app-habit-form',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" class="habit-form" novalidate>
      <div class="field">
        <label for="habit-name">Habit name</label>
        <input id="habit-name" formControlName="name" maxlength="50" autocomplete="off"
               [attr.aria-invalid]="showError('name')" aria-describedby="habit-name-error" />
        @if (showError('name')) {
          <small id="habit-name-error" class="error" role="alert">
            @if (form.controls.name.hasError('maxlength')) { Max 50 characters. } @else { Name is required. }
          </small>
        }
      </div>

      <div class="field">
        <label for="habit-frequency">Target frequency</label>
        <select id="habit-frequency" formControlName="frequencyType">
          <option value="none">None</option>
          <option value="daily">Daily</option>
          <option value="weekly">Times per week</option>
        </select>
      </div>

      @if (form.controls.frequencyType.value === 'weekly') {
        <div class="field">
          <label for="habit-times">Times per week</label>
          <input id="habit-times" type="number" min="1" max="7" formControlName="timesPerWeek"
                 [attr.aria-invalid]="showError('timesPerWeek')" />
          @if (showError('timesPerWeek')) {
            <small class="error" role="alert">Enter a number from 1 to 7.</small>
          }
        </div>
      }

      <div class="field">
        <label for="habit-reminder">Reminder time</label>
        <input id="habit-reminder" type="time" formControlName="reminderTime" />
      </div>

      <div class="actions">
        <button type="submit" [disabled]="busy()">{{ habit() ? 'Save changes' : 'Add habit' }}</button>
        @if (habit()) {
          <button type="button" (click)="cancelled.emit()">Cancel</button>
        }
      </div>
    </form>
  `,
  styles: `
    .habit-form { display: flex; flex-wrap: wrap; gap: .75rem; align-items: flex-end; }
    .field { display: flex; flex-direction: column; gap: .25rem; }
    .error { color: #b00020; }
    .actions { display: flex; gap: .5rem; }
  `,
})
export class HabitForm {
  /** Habit being edited; null/undefined = create mode. */
  readonly habit = input<Habit | null>(null);
  readonly busy = input(false);
  readonly saved = output<HabitDraft>();
  readonly cancelled = output<void>();

  private readonly fb = inject(NonNullableFormBuilder);

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(50), Validators.pattern(/\S/)]],
    frequencyType: this.fb.control<FrequencyType>('none'),
    timesPerWeek: [3, [Validators.required, Validators.min(1), Validators.max(7)]],
    reminderTime: ['', Validators.pattern(/^([01]\d|2[0-3]):[0-5]\d$/)],
  });

  constructor() {
    // Re-fill the form whenever the edited habit changes.
    effect(() => this.reset(this.habit()));
  }

  showError(control: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[control];
    return c.invalid && (c.touched || c.dirty);
  }

  submit(): void {
    const { name, frequencyType, timesPerWeek, reminderTime } = this.form.getRawValue();
    const weekly = frequencyType === 'weekly';
    if (this.form.controls.name.invalid || this.form.controls.reminderTime.invalid ||
        (weekly && this.form.controls.timesPerWeek.invalid)) {
      this.form.markAllAsTouched();
      return;
    }
    const draft: HabitDraft = {
      name: name.trim(),
      ...(frequencyType === 'daily' && { frequency: { type: 'daily' } }),
      ...(weekly && { frequency: { type: 'weekly', timesPerWeek } }),
      ...(reminderTime && { reminderTime }),
    };
    this.saved.emit(draft);
  }

  /** Called by the container after a successful create. */
  reset(habit: Habit | null = null): void {
    const f = habit?.frequency;
    this.form.reset({
      name: habit?.name ?? '',
      frequencyType: f?.type ?? 'none',
      timesPerWeek: f?.type === 'weekly' ? f.timesPerWeek : 3,
      reminderTime: habit?.reminderTime ?? '',
    });
  }
}
