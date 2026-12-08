import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { HabitRepository } from './core/data/habit.repository';
import { HabitsPage } from './features/habits/habits-page';
import { FakeHabitRepository } from './testing/fake-habit.repository';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), { provide: HabitRepository, useValue: new FakeHabitRepository() }],
    });
  });

  it('renders the shell header', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent).toContain('Habit Tracker');
  });

  it.each(['/', '/unknown'])('redirects %s to /habits', async (url) => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl(url, HabitsPage);
    expect(page).toBeInstanceOf(HabitsPage);
  });
});
