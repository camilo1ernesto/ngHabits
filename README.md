# Habit Tracker

A simple local habit tracker built with Angular 21. You can create, edit and delete habits, mark one as done for today, and filter or search the list. Data is saved in the browser's `localStorage`.

## Run it
```bash
npm install
npm start                    # http://localhost:4200 → /habits
npx ng test --watch=false    # unit + integration tests (Vitest)
npm run build                # production build → dist/habit-tracker
```

## Features
| Feature | Requirement |
|---|---|
| Create / edit / delete habits (delete asks for confirmation) | FR-01–03 |
| Mark done for today, or undo it | FR-04 |
| List with an All / Done today / Not done today filter | FR-05–06 |
| Search by name | FR-10 |
| Optional target frequency (daily or N per week) and reminder time | FR-09, FR-11 |
| Streak counter 🔥 (consecutive days; still counts if today is not done yet) | FR-12 |
| 30-day heatmap per habit; click a past day to log or unlog it | FR-13, FR-08 |
| Data survives a reload (`localStorage`, key `habit-tracker.v1`) | FR-07 |

All Must, Should and Optional requirements are built.

## Architecture (short version)
```
components (presentational) → habits-page (container) → HabitStore (signals)
  → HabitRepository (abstract) → LocalStorageHabitRepository
```
- Persistence is chosen in one place, `app.config.ts`. To use a real API, write `HttpHabitRepository` and change that provider.
- `domain/` holds pure TypeScript (models, date utils, rules).

## Docs
- [Requirements](docs/requirements.md): FR/NFR with Must/Should/Optional priorities, assumptions, out of scope
- [Architecture & plan](docs/architecture.md)
- [ADR-001: Persistence](docs/adr/ADR-001-persistence.md)
- [CLAUDE.md](CLAUDE.md): guardrails for AI-assisted development
