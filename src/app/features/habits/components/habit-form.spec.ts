import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Habit, HabitDraft } from '../../../domain/habit.model';
import { HabitForm } from './habit-form';

describe('HabitForm', () => {
  let fixture: ComponentFixture<HabitForm>;
  let el: HTMLElement;
  let emitted: HabitDraft[];

  const input = (sel: string) => el.querySelector<HTMLInputElement | HTMLSelectElement>(sel)!;
  const type = async (sel: string, value: string) => {
    const i = input(sel);
    i.value = value;
    i.dispatchEvent(new Event(i instanceof HTMLSelectElement ? 'change' : 'input'));
    await fixture.whenStable();
  };
  const submit = async () => {
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(HabitForm);
    el = fixture.nativeElement;
    emitted = [];
    fixture.componentInstance.saved.subscribe((d) => emitted.push(d));
    await fixture.whenStable();
  });

  it('shows "required" and does not emit when the name is blank', async () => {
    await type('#habit-name', '   ');
    await submit();
    expect(emitted).toEqual([]);
    expect(el.textContent).toContain('Name is required.');
  });

  it('emits a trimmed draft with only the fields that were set', async () => {
    await type('#habit-name', '  Read  ');
    await submit();
    expect(emitted).toEqual([{ name: 'Read' }]);
  });

  it('emits weekly frequency and reminder time', async () => {
    await type('#habit-name', 'Gym');
    await type('#habit-frequency', 'weekly');
    await type('#habit-times', '4');
    await type('#habit-reminder', '07:30');
    await submit();
    expect(emitted).toEqual([{ name: 'Gym', frequency: { type: 'weekly', timesPerWeek: 4 }, reminderTime: '07:30' }]);
  });

  it('rejects an out-of-range times per week', async () => {
    await type('#habit-name', 'Gym');
    await type('#habit-frequency', 'weekly');
    await type('#habit-times', '9');
    await submit();
    expect(emitted).toEqual([]);
    expect(el.textContent).toContain('1 to 7');
  });

  it('pre-fills in edit mode and shows Save/Cancel', async () => {
    const habit: Habit = { id: '1', name: 'Run', frequency: { type: 'daily' }, reminderTime: '06:00', createdAt: '', completions: [] };
    fixture.componentRef.setInput('habit', habit);
    await fixture.whenStable();
    expect((input('#habit-name') as HTMLInputElement).value).toBe('Run');
    expect(input('#habit-frequency').value).toBe('daily');
    expect(el.textContent).toContain('Save changes');
    expect(el.textContent).toContain('Cancel');
  });
});
