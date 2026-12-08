import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { HabitRepository } from './core/data/habit.repository';
import { LocalStorageHabitRepository } from './core/data/local-storage-habit.repository';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    // The only place persistence is chosen (ADR-001). Swap for HttpHabitRepository later.
    { provide: HabitRepository, useClass: LocalStorageHabitRepository },
  ],
};
