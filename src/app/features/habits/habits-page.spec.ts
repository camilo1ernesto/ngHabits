import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HabitRepository } from '../../core/data/habit.repository';
import { FakeHabitRepository } from '../../testing/fake-habit.repository';
import { HabitsPage } from './habits-page';
import { HabitStore } from './habit.store';

describe('HabitsPage (integration with fake repo)', () => {
  let fixture: ComponentFixture<HabitsPage>;
  let el: HTMLElement;
  let repo: FakeHabitRepository;

  const typeName = async (value: string) => {
    const i = el.querySelector<HTMLInputElement>('#habit-name')!;
    i.value = value;
    i.dispatchEvent(new Event('input'));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };
  const names = () => [...el.querySelectorAll('.habit-list .name')].map((n) => n.textContent?.trim());
  const click = async (text: string) => {
    [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!.click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    repo = new FakeHabitRepository();
    TestBed.configureTestingModule({ providers: [{ provide: HabitRepository, useValue: repo }] });
    fixture = TestBed.createComponent(HabitsPage);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('creates, toggles, filters, edits and deletes a habit end to end', async () => {
    await typeName('Read');
    await typeName('Run');
    expect(names()).toEqual(['Read', 'Run']);

    el.querySelector<HTMLInputElement>('.habit-list input[type=checkbox]')!.click();
    await fixture.whenStable();
    expect(repo.habits[0].completions).toEqual([TestBed.inject(HabitStore).today()]);
    expect(el.querySelector('[aria-label="1 day streak"]')?.textContent).toContain('1');

    await click('Done today');
    expect(names()).toEqual(['Read']);
    await click('Not done today');
    expect(names()).toEqual(['Run']);
    await click('All');

    el.querySelector<HTMLButtonElement>('[aria-label="Edit Run"]')!.click();
    await fixture.whenStable();
    expect(el.textContent).toContain('Edit habit');
    await typeName('Jog');
    expect(names()).toEqual(['Read', 'Jog']);

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    el.querySelector<HTMLButtonElement>('[aria-label="Delete Read"]')!.click();
    await fixture.whenStable();
    expect(names()).toEqual(['Jog']);
    expect(repo.habits.map((h) => h.name)).toEqual(['Jog']);
  });

  it('logs a past day by clicking a heatmap cell', async () => {
    await typeName('Read');
    const yesterday = el.querySelectorAll<HTMLButtonElement>('.cell')[28];
    yesterday.click();
    await fixture.whenStable();
    expect(repo.habits[0].completions).toEqual([yesterday.title]);
    expect(el.querySelectorAll('.cell')[28].classList).toContain('done');
  });

  it('does not delete when the confirm is cancelled', async () => {
    await typeName('Read');
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    el.querySelector<HTMLButtonElement>('[aria-label="Delete Read"]')!.click();
    await fixture.whenStable();
    expect(names()).toEqual(['Read']);
  });
});
