import { TestBed } from '@angular/core/testing';
import { HabitRepository } from '../../core/data/habit.repository';
import { FakeHabitRepository } from '../../testing/fake-habit.repository';
import { HabitStore } from './habit.store';

describe('HabitStore', () => {
  let store: HabitStore;
  let repo: FakeHabitRepository;

  beforeEach(() => {
    repo = new FakeHabitRepository();
    TestBed.configureTestingModule({ providers: [{ provide: HabitRepository, useValue: repo }] });
    store = TestBed.inject(HabitStore);
    store.today.set('2026-12-08');
  });

  it('loads habits from the repository', async () => {
    repo.habits = [{ id: 'a', name: 'A', createdAt: '', completions: [] }];
    expect(await store.load()).toBe(true);
    expect(store.habits()).toEqual(repo.habits);
    expect(store.loading()).toBe(false);
  });

  it('adds, edits and removes a habit', async () => {
    await store.add({ name: 'Read', frequency: { type: 'daily' } });
    const [h] = store.habits();
    expect(h).toMatchObject({ name: 'Read', completions: [] });

    await store.edit({ ...h, name: 'Read 20 min', reminderTime: '21:00' });
    expect(store.habits()[0]).toMatchObject({ name: 'Read 20 min', reminderTime: '21:00' });

    await store.remove(h.id);
    expect(store.habits()).toEqual([]);
    expect(repo.habits).toEqual([]);
  });

  it('toggles done for today and for a past day', async () => {
    await store.add({ name: 'Run' });
    const id = store.habits()[0].id;

    await store.toggle(id);
    expect(store.isDoneToday(store.habits()[0])).toBe(true);
    await store.toggle(id, '2026-12-01');
    expect(store.habits()[0].completions).toEqual(['2026-12-01', '2026-12-08']);
    await store.toggle(id);
    expect(store.isDoneToday(store.habits()[0])).toBe(false);
    expect(repo.habits[0].completions).toEqual(['2026-12-01']);
  });

  it('rejects logging a future date', async () => {
    await store.add({ name: 'Run' });
    expect(await store.toggle(store.habits()[0].id, '2999-01-01')).toBe(false);
    expect(store.error()).toMatch(/future/);
    expect(store.habits()[0].completions).toEqual([]);
  });

  it('filters by status and search', async () => {
    await store.add({ name: 'Read' });
    await store.add({ name: 'Run' });
    await store.toggle(store.habits()[0].id);

    store.filter.set('done');
    expect(store.visibleHabits().map((h) => h.name)).toEqual(['Read']);
    store.filter.set('pending');
    expect(store.visibleHabits().map((h) => h.name)).toEqual(['Run']);
    store.filter.set('all');
    store.search.set('ru');
    expect(store.visibleHabits().map((h) => h.name)).toEqual(['Run']);
  });

  it('keeps state unchanged and exposes the error when the repository fails', async () => {
    await store.add({ name: 'Read' });
    repo.failNext = true;
    expect(await store.remove(store.habits()[0].id)).toBe(false);
    expect(store.habits()).toHaveLength(1);
    expect(store.error()).toBe('Simulated API failure');
    store.clearError();
    expect(store.error()).toBeNull();
  });
});
