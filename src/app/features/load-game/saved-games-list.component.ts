/** Table of saved games with Resume and Delete. Used on /load and /stats. */
import { TitleCasePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { GameState } from '../../core/models/sudoku.models';
import { StorageService } from '../../core/services/storage.service';
import { SudokuEngineService } from '../../core/services/sudoku-engine.service';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-saved-games-list',
  standalone: true,
  imports: [TitleCasePipe, RouterLink, IconComponent],
  template: `
    <section class="card panel">
      <h2><app-icon name="saved" /> Saved Games</h2>
      <ul>
        @for (game of savedGames(); track game.id) {
          <li>
            <strong class="level">{{ game.difficulty | titlecase }}</strong>
            <span class="mono">{{ formatDuration(game.elapsedSeconds) }}</span>
            <span>Mistakes: {{ game.mistakes }}</span>
            <span>Hints: {{ game.hintsUsed }}</span>
            <span class="muted" [title]="formatDate(game.updatedAt)">
              Saved {{ timeAgo(game.updatedAt) }}
            </span>
            <span class="actions">
              <button type="button" class="btn small" (click)="resumeGame(game)">
                <app-icon name="play" /> Resume
              </button>
              <button type="button" class="btn small" (click)="deleteGame(game.id)">
                <app-icon name="trash" /> Delete
              </button>
            </span>
          </li>
        } @empty {
          <li class="muted">
            No saved games yet.
            <a routerLink="/" class="btn small actions"><app-icon name="play" /> Start a game</a>
          </li>
        }
      </ul>
    </section>
  `,
  styles: [`
    .panel {
      padding: 0;
      overflow: hidden;
    }
    h2 {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      padding: 12px 16px;
      background: var(--color-related);
      font-size: 0.95rem;
    }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 20px;
      padding: 10px 16px;
      border-top: 1px solid var(--color-line);
      font-size: 0.9rem;
    }
    .level {
      min-width: 60px;
    }
    .actions {
      display: inline-flex;
      gap: 8px;
      margin-left: auto;
    }
  `],
})
export class SavedGamesListComponent {
  private readonly router = inject(Router);
  private readonly engine = inject(SudokuEngineService);
  private readonly storage = inject(StorageService);

  readonly savedGames = signal<GameState[]>(this.loadGamesSafe());

  resumeGame(game: GameState): void {
    this.engine.loadGame(game);
    void this.router.navigate(['/game']);
  }

  deleteGame(gameId: string): void {
    this.storage.deleteSavedGame(gameId);
    this.savedGames.set(this.loadGamesSafe());
  }

  formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }

  formatDate(isoDate: string): string {
    return new Date(isoDate).toLocaleString();
  }

  /** Short age of a save: "just now", "5m ago", "2h ago" or "3d ago". */
  timeAgo(isoDate: string): string {
    const minutes = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h ago`;
    return `${Math.floor(minutes / (24 * 60))}d ago`;
  }

  /** Newest save first. Damaged storage shows an empty list instead of crashing. */
  private loadGamesSafe(): GameState[] {
    try {
      return this.storage
        .getSavedGames()
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    } catch {
      return [];
    }
  }
}
