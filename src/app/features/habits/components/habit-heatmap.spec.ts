import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Habit } from '../../../domain/habit.model';
import { HabitHeatmap } from './habit-heatmap';

describe('HabitHeatmap', () => {
  let fixture: ComponentFixture<HabitHeatmap>;
  let el: HTMLElement;
  const habit: Habit = { id: '1', name: 'Read', createdAt: '', completions: ['2026-12-08', '2026-11-09', '2026-11-08'] };

  beforeEach(async () => {
    fixture = TestBed.createComponent(HabitHeatmap);
    fixture.componentRef.setInput('habit', habit);
    fixture.componentRef.setInput('today', '2026-12-08');
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  const cells = () => [...el.querySelectorAll<HTMLButtonElement>('.cell')];

  it('renders 30 cells from 29 days ago to today, marking completions in range', () => {
    expect(cells()).toHaveLength(30);
    expect(cells()[0].title).toBe('2026-11-09');
    expect(cells()[29].title).toBe('2026-12-08');
    expect(cells().filter((c) => c.classList.contains('done')).map((c) => c.title)).toEqual(['2026-11-09', '2026-12-08']);
    expect(cells()[29].classList).toContain('today');
  });

  it('emits the clicked day', () => {
    const emitted: string[] = [];
    fixture.componentInstance.dayToggled.subscribe((d) => emitted.push(d));
    cells()[27].click();
    expect(emitted).toEqual(['2026-12-06']);
  });
});
