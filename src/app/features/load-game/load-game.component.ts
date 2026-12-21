import { Component } from '@angular/core';
import { TopNavComponent } from '../../shared/top-nav.component';
import { SavedGamesListComponent } from './saved-games-list.component';

@Component({
  selector: 'app-load-game',
  standalone: true,
  imports: [TopNavComponent, SavedGamesListComponent],
  template: `
    <app-top-nav />
    <main class="page load-game">
      <div>
        <h1>Saved Games</h1>
        <p class="muted">Resume a saved Sudoku session or remove old entries</p>
      </div>
      <app-saved-games-list />
    </main>
  `,
})
export class LoadGameComponent {}
