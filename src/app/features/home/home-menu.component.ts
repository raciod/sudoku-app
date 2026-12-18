import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Difficulty, GameState, PlayerStats } from '../../core/models/sudoku.models';
import { SudokuEngineService } from '../../core/services/sudoku-engine.service';
import { StorageService } from '../../core/services/storage.service';

@Component({
  selector: 'app-home-menu',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="home-menu">
      <header class="home-header">
        <h1>SUDOKU</h1>
        <p class="subtitle">Select Difficulty to Start</p>
        <nav class="nav-links" aria-label="Main navigation">
          <a routerLink="/load" class="btn-secondary">Saved Games</a>
          <a routerLink="/stats" class="btn-secondary">Statistics</a>
        </nav>
      </header>

      <div class="difficulty-grid" role="radiogroup" aria-label="Difficulty">
        @for (option of difficulties; track option.value) {
          <button
            type="button"
            class="difficulty-card"
            [class.active]="selectedDifficulty() === option.value"
            (click)="selectedDifficulty.set(option.value)"
          >
            <span class="diff-title">{{ option.label }}</span>
            <span class="diff-clues">{{ option.clues }}</span>
            <span class="diff-best">
              Best: {{ formatBestTime(stats().bestTimes[option.value]) }}
            </span>
          </button>
        }
      </div>

      <div class="actions">
        <button type="button" class="btn-primary" (click)="startNewGame()">
          Start New Game
        </button>

        @if (latestSavedGame(); as saved) {
          <button type="button" class="btn-outline" (click)="resumeSavedGame(saved)">
            Resume Saved Game: {{ saved.difficulty | titlecase }} · {{ formatDuration(saved.elapsedSeconds) }}
          </button>
        }
      </div>

      <footer class="summary">
        <span>Games played: {{ stats().gamesPlayed }}</span>
        <span>Win rate: {{ winRate() }}%</span>
      </footer>
    </section>
  `,
  styles: [`
    .home-menu {
      max-width: 720px;
      margin: 2rem auto;
      padding: 1.5rem;
      display: grid;
      gap: 1.5rem;
    }
    .home-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .subtitle {
      width: 100%;
      margin: 0;
      color: var(--text-muted, #64748b);
    }
    .nav-links, .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    .difficulty-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
    }
    .difficulty-card {
      display: grid;
      gap: 0.35rem;
      padding: 1rem;
      text-align: left;
      border-radius: 10px;
      border: 1px solid var(--border-color, #cbd5e1);
      background: var(--surface-card, #ffffff);
      color: inherit;
      cursor: pointer;
    }
    .difficulty-card.active {
      border-color: var(--accent-primary, #2563EB);
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.2);
    }
    .btn-primary, .btn-secondary, .btn-outline {
      padding: 0.75rem 1.25rem;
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
    .btn-secondary, .btn-outline {
      background: transparent;
      border-color: var(--border-color, #cbd5e1);
      color: inherit;
    }
    .summary {
      display: flex;
      gap: 1.5rem;
      font-size: 0.9rem;
      color: var(--text-muted, #64748b);
    }
  `]
})
export class HomeMenuComponent {
  private readonly router = inject(Router);
  private readonly engine = inject(SudokuEngineService);
  private readonly storage = inject(StorageService);

  readonly difficulties: Array<{ value: Difficulty; label: string; clues: string }> = [
    { value: 'easy', label: 'Easy', clues: '36+ Clues' },
    { value: 'medium', label: 'Medium', clues: '32 Clues' },
    { value: 'hard', label: 'Hard', clues: '24 Clues' }
  ];

  readonly selectedDifficulty = signal<Difficulty>('medium');
  readonly stats = signal<PlayerStats>(this.loadStatsSafe());
  readonly latestSavedGame = signal<GameState | null>(this.loadLatestGameSafe());

  winRate(): string {
    const { gamesPlayed, gamesWon } = this.stats();
    if (!gamesPlayed) return '0.0';
    return ((gamesWon / gamesPlayed) * 100).toFixed(1);
  }

  startNewGame(): void {
    this.engine.startNewGame(this.selectedDifficulty());
    void this.router.navigate(['/game']);
  }

  resumeSavedGame(game: GameState): void {
    this.engine.loadGame(game);
    void this.router.navigate(['/game']);
  }

  formatDuration(seconds: number): string {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }

  formatBestTime(seconds: number | null): string {
    return seconds === null ? '--:--' : this.formatDuration(seconds);
  }

  private loadStatsSafe(): PlayerStats {
    try {
      return this.storage.getStats();
    } catch {
      return {
        gamesPlayed: 0,
        gamesWon: 0,
        bestTimes: { easy: null, medium: null, hard: null },
        totalHintsUsed: 0
      };
    }
  }

  private loadLatestGameSafe(): GameState | null {
    try {
      const games = this.storage.getSavedGames();
      return games[0] ?? null;
    } catch {
      return null;
    }
  }
}