# Habit Tracker — Architecture & Implementation Plan

> **Status: APPROVED** (2026-12-08) — persistence: localStorage (Option A); single page served through routing.
> Related: [requirements.md](requirements.md) · [ADR-001 Persistence](adr/ADR-001-persistence.md)

**Stack:** Angular 21 (standalone components, signals, new control flow `@if/@for`), TypeScript strict, Vitest. No UI library.

## 1. Layers

```
┌─────────────────────────────────────────────┐
│ Presentation   features/habits/components   │  Components: inputs/outputs, no logic or storage access
├─────────────────────────────────────────────┤
│ State/Facade   HabitStore (signals)         │  App state, derived data (filter, doneToday, streak)
├─────────────────────────────────────────────┤
│ Data access    HabitRepository (abstract)   │  Async CRUD contract returning Observables, same shape as a future REST API
│                ├─ LocalStorageHabitRepository  ← used now
│                └─ HttpHabitRepository          ← later, real API
├─────────────────────────────────────────────┤
│ Domain         models + pure functions      │  Habit type, date utils, streak calc (no Angular)
└─────────────────────────────────────────────┘
```

Rules:
- Each layer only talks to the layer directly below it. Components never touch `localStorage` or `HttpClient`.
- The repository is an **abstract class used as a DI token**, so the store depends on the contract, not on how the data is stored.
- Changing persistence later is **one line** in `app.config.ts`:
  `{ provide: HabitRepository, useClass: LocalStorageHabitRepository }`.
- The domain layer is pure TypeScript, so it is easy to unit test.

## 2. Persistence proposal (summary of ADR-001)

A browser app cannot write to a local file directly. Options considered:

| Option | API emulation | Extra process | 30-min fit |
|---|---|---|---|
| **A. localStorage behind an async repository** (recommended) | Good: Observable API with simulated latency | None | ✅ |
| B. `json-server` + `db.json` (a real local file, real REST) | Excellent: the real `HttpClient` code is used | Yes, a second `npm` script | ⚠️ |
| C. IndexedDB | Good | None | ❌ more code, no benefit at this size |

**Recommendation: A now, B as the drop-in upgrade.** The repository contract matches REST (`GET/POST/PUT/DELETE /habits`), so moving to `json-server` or the real backend means writing `HttpHabitRepository` and changing the provider. The store and components stay the same.

## 3. Folder structure

```
src/app/
  core/
    data/
      habit.repository.ts                 # abstract class (contract)
      local-storage-habit.repository.ts   # implementation + latency simulation
  domain/
    habit.model.ts                        # Habit, HabitDraft, Frequency, HabitFilter
    date.utils.ts                         # todayKey(), toDateKey()
    habit.rules.ts                        # isDoneOn(), toggleCompletion(), matchesFilter()
    streak.ts                             # currentStreak() (optional, FR-12)
  features/habits/
    habit.store.ts                        # signals state + actions
    habits-page.ts                        # container: wires the store to the children
    components/
      habit-form.ts                       # create/edit, reactive form + validation
      habit-list.ts                       # list + toggle/edit/delete outputs
      habit-filter.ts                     # All/Done/Not-done + search
      habit-heatmap.ts                    # last 30 days grid; clicking a cell toggles that day (FR-08/13)
  testing/
    fake-habit.repository.ts              # in-memory repo for store tests (failNext to simulate errors)
  app.config.ts / app.routes.ts / app.ts
```

### Routing
The app is a single page, but it goes through the router so that more pages can be added later without restructuring:
```ts
// app.routes.ts
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'habits' },
  { path: 'habits', title: 'Habits',
    loadComponent: () => import('./features/habits/habits-page').then(m => m.HabitsPage) },
  { path: '**', redirectTo: 'habits' },
];
```
- `app.ts` only holds the shell: header + `<router-outlet />`.
- The feature is lazy-loaded with `loadComponent`. `provideRouter(routes, withComponentInputBinding())` is set up in `app.config.ts`.
- The filter can be mirrored to the query string (`?filter=done`) as a Should item if there is time.

## 4. Key contracts

```ts
// domain/habit.model.ts
export type Frequency = { type: 'daily' } | { type: 'weekly'; timesPerWeek: number };
export interface Habit {
  id: string; name: string; frequency?: Frequency; reminderTime?: string;
  createdAt: string; completions: string[];   // 'YYYY-MM-DD'
}
export type HabitDraft = Pick<Habit, 'name' | 'frequency' | 'reminderTime'>;
export type HabitFilter = 'all' | 'done' | 'pending';

// core/data/habit.repository.ts
export abstract class HabitRepository {
  abstract getAll(): Observable<Habit[]>;
  abstract create(draft: HabitDraft): Observable<Habit>;
  abstract update(habit: Habit): Observable<Habit>;
  abstract delete(id: string): Observable<void>;
}
```

`HabitStore` (`providedIn: 'root'`):
- State signals: `habits`, `filter`, `search`, `loading`, `error`
- Computed: `visibleHabits`, `isDoneToday(id)`
- Actions: `load()`, `add(draft)`, `edit(habit)`, `remove(id)`, `toggle(id, date = today)`. Toggling changes `completions`, then calls `repo.update`.
- Actions return `Promise<boolean>` (true = success), so a container can, for example, close the form only after a save succeeds. On failure, `error()` holds the message.
- Updates are pessimistic: state changes only after the repository call succeeds. This keeps behaviour correct when a real API is used.

## 5. Angular best practices applied

- Standalone components, `ChangeDetectionStrategy.OnPush`, `input()`/`output()` signal APIs, `inject()`.
- Container/presentational split: only `habits-page` knows about the store.
- Typed reactive forms with validators (required, maxLength 50, HH:mm pattern).
- `track habit.id` in `@for`; there are no manual subscriptions in components (the store handles them).
- Strict TS and templates; no `any`.
- Error handling: the repository catches bad or missing JSON and returns `[]`; the store exposes `error()` for the UI.

## 6. Testing strategy (Vitest)

| Target | What | Priority |
|---|---|---|
| `LocalStorageHabitRepository` | CRUD round trip, handles corrupt JSON | Must |
| `HabitStore` | add/edit/remove/toggle, filter, using a **fake in-memory repository** | Must |
| `date.utils`, `streak` | pure function cases | Should |
| `HabitFormComponent` | validation messages | Optional |
| Routing | `/` and unknown paths redirect to `/habits` (`RouterTestingHarness`) | Should |

## 7. Implementation plan (30-min timebox)

| # | Step | Req | Time | Done when |
|---|---|---|---|---|
| 1 | Domain models + date utils | — | 3' | compiles |
| 2 | Repository contract + localStorage impl + tests | FR-07, NFR-05 | 6' | tests green |
| 3 | HabitStore + tests (fake repo) | FR-01–06 | 7' | tests green |
| 4 | Form component (create/edit) | FR-01, 02, 09, 11 | 5' | can add/edit habits |
| 5 | List + toggle + delete + filter; wire `habits` route + app shell | FR-03–06, 10 | 5' | demo flow works at /habits |
| 6 | Verify: `ng test`, `ng build`, manual smoke test, README | NFR-01, 03 | 4' | all green |
| — | *Stretch:* past-date logging, streak, heatmap | FR-08, 12, 13 | if time | — |

Each step ends with tests or a build passing, then a commit, so there is always a working version to demo.

## 8. Decisions (approved 2026-12-08)

1. Persistence: **Option A (localStorage)** approved. See ADR-001 (Accepted).
2. Single page, **served through Angular routing** (lazy `habits` route, see §3).
