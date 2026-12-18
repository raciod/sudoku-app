import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { GameState } from '../../core/models/sudoku.models';
import { SudokuEngineService } from '../../core/services/sudoku-engine.service';
import { StorageService } from '../../core/services/storage.service';

@Component({
  selector: 'app-load-game',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="load-game">
      <header class="page-header">
        <div>
          <h1>Saved Games</h1>
          <p class="subtitle">Resume a saved Sudoku session or remove old entries</p>
        </div>
        <nav class="nav-links" aria-label="Secondary navigation">
          <a routerLink="/" class="btn-secondary">Home</a>
          <a routerLink="/stats" class="btn-secondary">Statistics</a>
        </nav>
      </header>

      @if (savedGames().length === 0) {
        <div class="empty-state">
          <p>No saved games found yet.</p>
          <a routerLink="/" class="btn-primary">Start New Game</a>
        </div>
      } @else {
        <ul class="saves-list">
          @for (game of savedGames(); track game.id) {
            <li class="save-card">
              <div class="save-meta">
                <strong class="badge">{{ game.difficulty | titlecase }}</strong>
                <span>Time: {{ formatDuration(game.elapsedSeconds) }}</span>
                <span>Mistakes: {{ game.mistakes }}</span>
                <span>Hints: {{ game.hintsUsed }}</span>
                <span class="date">Saved {{ formatDate(game.updatedAt) }}</span>
              </div>

              <div class="save-actions">
                <button type="button" class="btn-primary" (click)="resumeGame(game)">
                  Resume
                </button>
                <button type="button" class="btn-danger" (click)="deleteGame(game.id)">
                  Delete
                </button>
              </div>
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: [`
    .load-game {
      max-width: 820px;
      margin: 2rem auto;
      padding: 1.5rem;
      display: grid;
      gap: 1.5rem;
    }
    .page-header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }
    .subtitle, .date {
      color: var(--text-muted, #64748b);
      font-size: 0.9rem;
    }
    .nav-links, .save-actions {
      display: flex;
      gap: 0.65rem;
      flex-wrap: wrap;
    }
    .saves-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.85rem;
    }
    .save-card {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      padding: 1rem 1.25rem;
      border-radius: 10px;
      border: 1px solid var(--border-color, #cbd5e1);
      background: var(--surface-card, #ffffff);
    }
    .save-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.9rem;
    }
    .badge {
      padding: 0.2rem 0.6rem;
      border-radius: 999px;
      background: rgba(37, 99, 235, 0.12);
      color: var(--accent-primary, #2563EB);
      font-size: 0.85rem;
    }
    .empty-state {
      text-align: center;
      padding: 2.5rem 1rem;
      border-radius: 12px;
      border: 1px dashed var(--border-color, #cbd5e1);
      display: grid;
      gap: 1rem;
      justify-items: center;
    }
    .btn-primary, .btn-secondary, .btn-danger {
      padding: 0.6rem 1rem;
      border-radius: 8px;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid transparent;
    }
    .btn-primary {
      background: var(--accent-primary, #2563EB);
      color: #fff;
    }
    .btn-secondary {
      background: transparent;
      border-color: var(--border-color, #cbd5e1);
      color: inherit;
    }
    .btn-danger {
      background: transparent;
      border-color: var(--danger-color, #DC2626);
      color: var(--danger-color, #DC2626);
    }
  `]
})
export class LoadGameComponent {
  private readonly router = inject(Router);
  private readonly engine = inject(SudokuEngineService);
  private readonly storage = inject(StorageService);

  readonly savedGames = signal<GameState[]>(this.loadGamesSafe());

  resumeGame(game: GameState): void {
    this.engine.loadGame(game);
    void this.router.navigate(['/game']);
  }

  deleteGame(gameId: string): void {
    try {
      this.storage.deleteSavedGame(gameId);
      this.savedGames.set(this.loadGamesSafe());
    } catch {
      this.savedGames.update((games) => games.filter((g) => g.id !== gameId));
    }
  }

  formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }

  formatDate(isoDate: string): string {
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleString();
  }

  private loadGamesSafe(): GameState[] {
    try {
      const games = this.storage.getSavedGames();
      return [...games].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    } catch {
      return [];
    }
  }
}