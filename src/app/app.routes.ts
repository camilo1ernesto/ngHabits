import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'habits' },
  {
    path: 'habits',
    title: 'Habits',
    loadComponent: () => import('./features/habits/habits-page').then((m) => m.HabitsPage),
  },
  { path: '**', redirectTo: 'habits' },
];
