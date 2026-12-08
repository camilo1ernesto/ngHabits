import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** App shell: header + routed content. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header><h1>Habit Tracker</h1></header>
    <main><router-outlet /></main>
  `,
  styles: `
    :host { display: block; max-width: 720px; margin: 0 auto; padding: 1rem; font-family: system-ui, sans-serif; }
  `,
})
export class App {}
