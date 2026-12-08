import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { HabitNotFoundError, HabitRepository } from './habit.repository';
import {
  HABITS_STORAGE_KEY,
  LocalStorageHabitRepository,
  REPOSITORY_LATENCY_MS,
} from './local-storage-habit.repository';

/** Minimal in-memory Storage: Node's built-in localStorage global is unusable in tests. */
class MemoryStorage implements Storage {
  private data = new Map<string, string>();
  get length(): number { return this.data.size; }
  clear(): void { this.data.clear(); }
  getItem(key: string): string | null { return this.data.get(key) ?? null; }
  key(index: number): string | null { return [...this.data.keys()][index] ?? null; }
  removeItem(key: string): void { this.data.delete(key); }
  setItem(key: string, value: string): void { this.data.set(key, String(value)); }
}

describe('LocalStorageHabitRepository', () => {
  let repo: HabitRepository;

  beforeEach(() => {
    vi.stubGlobal('localStorage', new MemoryStorage());
    TestBed.configureTestingModule({
      providers: [
        { provide: HabitRepository, useClass: LocalStorageHabitRepository },
        { provide: REPOSITORY_LATENCY_MS, useValue: 0 },
      ],
    });
    repo = TestBed.inject(HabitRepository);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('returns an empty list when storage is empty', async () => {
    expect(await firstValueFrom(repo.getAll())).toEqual([]);
  });

  it('creates a habit with id, createdAt and no completions, and persists it', async () => {
    const created = await firstValueFrom(
      repo.create({ name: '  Read  ', frequency: { type: 'daily' }, reminderTime: '08:00' }),
    );
    expect(created).toMatchObject({ name: 'Read', completions: [], reminderTime: '08:00' });
    expect(created.id).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(HABITS_STORAGE_KEY)!)).toEqual([created]);
    expect(await firstValueFrom(repo.getAll())).toEqual([created]);
  });

  it('updates a habit and de-duplicates/sorts completions', async () => {
    const h = await firstValueFrom(repo.create({ name: 'Run' }));
    const saved = await firstValueFrom(
      repo.update({ ...h, name: 'Jog', completions: ['2026-12-08', '2026-12-01', '2026-12-08'] }),
    );
    expect(saved.completions).toEqual(['2026-12-01', '2026-12-08']);
    expect(await firstValueFrom(repo.getAll())).toEqual([saved]);
  });

  it('fails to update a missing habit', async () => {
    const ghost = { id: 'x', name: 'x', createdAt: '', completions: [] };
    await expect(firstValueFrom(repo.update(ghost))).rejects.toBeInstanceOf(HabitNotFoundError);
  });

  it('deletes a habit (and is idempotent)', async () => {
    const a = await firstValueFrom(repo.create({ name: 'A' }));
    const b = await firstValueFrom(repo.create({ name: 'B' }));
    await firstValueFrom(repo.delete(a.id));
    await firstValueFrom(repo.delete(a.id));
    expect(await firstValueFrom(repo.getAll())).toEqual([b]);
  });

  it.each(['{not json', '{"a":1}', 'null'])('falls back to [] for corrupt storage: %s', async (raw) => {
    localStorage.setItem(HABITS_STORAGE_KEY, raw);
    expect(await firstValueFrom(repo.getAll())).toEqual([]);
  });

  it('is lazy: nothing is written until subscribed', () => {
    repo.create({ name: 'Lazy' });
    expect(localStorage.getItem(HABITS_STORAGE_KEY)).toBeNull();
  });
});
