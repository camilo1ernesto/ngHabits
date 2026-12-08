# Habit Tracker — Requirements

**Timebox:** 30 minutes · **Stack:** Angular (standalone components, signals), no backend · **Persistence:** browser `localStorage`

Priority: **Must** = needed for a working demo · **Should** = do if time allows · **Optional** = stretch goals

## 1. Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01 | Create a habit with a **name** (required, 1–50 chars, trimmed) | Must |
| FR-02 | Edit a habit's name and optional fields | Must |
| FR-03 | Delete a habit (with a confirm prompt); its logs are deleted too | Must |
| FR-04 | Mark a habit as **done for today**, and undo it (toggle) | Must |
| FR-05 | List all habits, showing whether each is done today | Must |
| FR-06 | Filter the list: All / Done today / Not done today | Must |
| FR-07 | Persist habits and logs in `localStorage`; data survives a reload | Must |
| FR-08 | Log or unlog a habit for a **chosen past date** (click a heatmap cell, last 30 days; no future dates) | Should |
| FR-09 | Optional field **Target frequency**: daily or N times per week | Should |
| FR-10 | Search habits by name (text filter) | Should |
| FR-11 | Optional field **Reminder time** (HH:mm), stored and shown only | Optional |
| FR-12 | **Streak counter**: number of consecutive days done, ending today (or yesterday, if today is not done yet) | Optional |
| FR-13 | **Calendar heatmap** of completions for the last 30 days per habit | Optional |

## 2. Non-Functional Requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| NFR-01 | Runs locally with `npm install && npm start`; no external services | Must |
| NFR-02 | Clear layering: components → `HabitStore` (state) → `HabitRepository` (persistence; see architecture.md) | Must |
| NFR-03 | Unit tests for service logic (CRUD, toggle log, persistence) | Must |
| NFR-04 | TypeScript strict mode; no `any` | Must |
| NFR-05 | Invalid input is rejected with an inline message; corrupt or missing storage falls back to an empty list | Must |
| NFR-06 | Accessibility basics: labelled inputs, keyboard-usable buttons | Should |
| NFR-07 | Dates stored as local `YYYY-MM-DD` strings so time zones do not shift days | Should |
| NFR-08 | Simple layout that works on desktop and mobile widths | Optional |

## 3. Data Model

```ts
interface Habit {
  id: string;              // crypto.randomUUID()
  name: string;
  frequency?: { type: 'daily' } | { type: 'weekly'; timesPerWeek: number };
  reminderTime?: string;   // 'HH:mm'
  createdAt: string;       // ISO timestamp
  completions: string[];   // unique 'YYYY-MM-DD' dates
}
```
Storage key: `habit-tracker.v1` → `Habit[]` as JSON.

## 4. Assumptions

- Single user, single device, single browser. No login.
- A habit is either done or not done on a given day (no counts per day).
- "Today" means the browser's local date.
- Data volume is small (tens of habits), so we load and save the whole list on each change.
- Reminder time is stored data only; no notifications are sent.
- Modern evergreen browser (Chrome, Edge, Firefox, Safari).

## 5. Out of Scope

- Backend, API, database, auth, multi-user or cloud sync
- Real reminders or push notifications
- Import/export, backups, data migration
- Categories, tags, notes, habit archiving
- Charts beyond the optional heatmap; analytics
- i18n, theming, dark mode
- E2E tests, CI/CD, deployment
- AI features
