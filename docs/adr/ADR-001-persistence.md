# ADR-001: Persistence behind a repository abstraction

**Status:** Accepted (2026-12-08) · **Date:** 2026-12-08

## Context
The app needs data that survives a reload (FR-07) and must later connect to a REST API. It has no backend, and the build is timeboxed to 30 minutes. A browser cannot write to a local file without a server.

## Decision
- Define an abstract `HabitRepository` (Observable-based CRUD, the same shape as REST `/habits`), used as an Angular DI token.
- Implement `LocalStorageHabitRepository` now: key `habit-tracker.v1`, a small simulated delay, and a fallback to `[]` if the stored data is bad.
- Later: add `HttpHabitRepository` and change the provider in `app.config.ts`.

## Alternatives
- **json-server + `db.json`:** a real file and real HTTP, but it needs a second process and adds setup risk. This is the preferred next step.
- **IndexedDB:** more complex, with no benefit at this data size.
- **In-memory only:** fails FR-07.

## Consequences
- (+) The store, components and tests do not depend on where data is stored, and switching to the API is a one-line change.
- (+) Store tests use a fake repository, so they do not need `localStorage`.
- (−) Data is saved per browser only, and it is hard for a user to inspect or back up.
