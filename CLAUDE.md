# CLAUDE.md — Habit Tracker

A local habit tracker built in Angular 21. This is a 30-minute interview build: keep it simple, and keep the code working after every step.

## Source of truth (read before coding)
- **What to build:** [docs/requirements.md](docs/requirements.md). Use the IDs FR-xx / NFR-xx and the Must / Should / Optional priorities.
- **How to build it:** [docs/architecture.md](docs/architecture.md). Follow its layers, folder structure, contracts and step plan.
- **Decisions:** [docs/adr/](docs/adr/). Any change to architecture needs a new or updated ADR first.

**Approval gate:** if `architecture.md` or an ADR still says *PENDING APPROVAL* or *Proposed*, stop and ask the user before writing app code.

## Commands
```bash
npm start                      # ng serve → http://localhost:4200
npm test                       # Vitest via ng test
npx ng test --watch=false      # single run (use for verification)
npm run build                  # production build; must pass with no errors
```

## Workflow rules
1. Work through the architecture plan **one step at a time**, in order. Build Must items before Should items, and Should items before Optional ones.
2. Every step ends with: tests green, build green, then a short summary of which FR/NFR IDs it covers.
3. Write or update the tests in the same step as the code. Never skip or delete a test to make it pass.
4. Make the smallest change that meets the requirement. No speculative features, and nothing from "Out of Scope".
5. If a requirement is unclear or seems to conflict with the architecture, ask. Do not guess.
6. Do not add npm dependencies without approval.
7. Commit only when the user asks.

## Architecture guardrails (do not break)
- Layers: **components → `HabitStore` → `HabitRepository` (abstract) → implementation**. Each layer only calls the one directly below it.
- Components never use `localStorage`, `HttpClient` or the repository. Only `habits-page` injects the store; child components use `input()`/`output()` only.
- `HabitStore` depends on the abstract `HabitRepository` token, never on a concrete class.
- The persistence implementation is chosen in **one place only**: `app.config.ts` providers.
- Repository methods return `Observable`s that match the REST contract (`getAll/create/update/delete`).
- `domain/` is pure TypeScript: no Angular imports and no side effects.
- Dates are local `YYYY-MM-DD` strings. Always use `date.utils.ts`; never use `toISOString()` to get a day key.

## Angular conventions
- Standalone components (the default; do not add `standalone: true`), `ChangeDetectionStrategy.OnPush`.
- Signals for state (`signal`, `computed`). Use `input()`, `output()` and `inject()`; no constructor injection and no `@Input` decorators.
- Use the new control flow `@if` / `@for` (always add `track item.id`) and avoid `*ngIf` / `*ngFor`.
- Typed reactive forms with validators. Show validation messages inline.
- No manual `subscribe` in components. The store owns subscriptions.
- File names follow the architecture doc (`habit-list.ts`, `habit.store.ts`). One component per file, with an inline template while it stays small.
- TypeScript strict: no `any`, no non-null `!` unless justified. Prefer `readonly`.
- Accessibility: every input has a `<label>`, use real `<button>` elements, and the app must be usable with the keyboard.

## Testing conventions (Vitest)
- Spec files sit next to the source as `*.spec.ts`.
- Test the store with a **fake in-memory `HabitRepository`**, provided through `TestBed`.
- Test the repository against `localStorage` and clear it in `beforeEach`. Include a case with corrupt JSON.
- Pure domain functions get table-style cases (edge cases: an empty list, today, a streak gap).

## Definition of Done (per step)
- [ ] Requirement IDs listed and met
- [ ] `npx ng test --watch=false` passes
- [ ] `npm run build` passes, with no new warnings
- [ ] Architecture guardrails respected (check the layers and imports)
- [ ] Docs updated if behaviour or a decision changed
