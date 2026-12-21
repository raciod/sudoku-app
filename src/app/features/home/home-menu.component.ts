import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Difficulty, GameState, PlayerStats } from '../../core/models/sudoku.models';
import { SudokuEngineService } from '../../core/services/sudoku-engine.service';
import { StorageService } from '../../core/services/storage.service';
import { IconComponent } from '../../shared/icon.component';
import { TopNavComponent } from '../../shared/top-nav.component';

@Component({
  selector: 'app-home-menu',
  standalone: true,
  imports: [CommonModule, IconComponent, TopNavComponent],
  template: `
    <app-top-nav />
    <main class="home-menu">
      <h1><app-icon name="grid" /> SUDOKU</h1>
      <p class="subtitle">Select Difficulty to Start</p>

      <div class="difficulty-grid" role="group" aria-label="Difficulty">
        @for (option of difficulties; track option.value) {
          <button
            type="button"
            class="card difficulty-card"
            [class.active]="selectedDifficulty() === option.value"
            [attr.aria-pressed]="selectedDifficulty() === option.value"
            (click)="selectedDifficulty.set(option.value)"
          >
            <!-- 1, 2 or 3 coloured tiles show how hard it is -->
            <span class="tiles" [class]="option.value" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="card-top">
              <strong>{{ option.label }}</strong>
              <span class="badge" [class]="option.value">{{ option.clues }}</span>
            </span>
            <span class="muted">
              Best Time: <span class="mono">{{ formatBestTime(stats().bestTimes[option.value]) }}</span>
            </span>
          </button>
        }
      </div>

      <div class="actions">
        <button type="button" class="btn primary" (click)="startNewGame()">
          <app-icon name="play" /> Start New Game
        </button>

        @if (latestSavedGame(); as saved) {
          <button type="button" class="btn" (click)="resumeSavedGame(saved)">
            <app-icon name="restart" />
            Resume Saved Game: {{ saved.difficulty | titlecase }} • {{ formatDuration(saved.elapsedSeconds) }}
          </button>
        }
      </div>

      <p class="activity">
        Recent activity: {{ stats().gamesPlayed }} games played • {{ winRate() }}% Win Rate
      </p>
    </main>
  `,
  styles: [`
    .home-menu {
      display: grid;
      justify-items: center;
      gap: 20px;
      max-width: 660px;
      margin: 0 auto;
      padding: 48px 16px;
    }
    h1 {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0;
      font-size: 3rem;
      font-weight: 900;
      letter-spacing: 0.02em;
    }
    h1 app-icon {
      color: var(--color-link);
    }
    .subtitle {
      margin: 0;
    }
    .difficulty-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 14px;
      width: 100%;
    }
    .difficulty-card {
      display: grid;
      gap: 8px;
      color: inherit;
      text-align: left;
      cursor: pointer;
      transition: transform 0.15s;
    }
    .difficulty-card:hover {
      transform: translateY(-2px);
    }
    .difficulty-card.active {
      border-color: var(--color-primary);
      box-shadow: 0 0 0 2px var(--color-primary), var(--shadow);
    }
    .tiles {
      display: flex;
      gap: 5px;
    }
    .tiles i {
      width: 22px;
      height: 22px;
      border-radius: 7px;
      background: var(--color-line);
    }
    .tiles.easy i:nth-child(1) {
      background: #14a394;
    }
    .tiles.medium i:nth-child(-n + 2) {
      background: #fbbf24;
    }
    .tiles.hard i {
      background: #f4637a;
    }
    .card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .badge {
      padding: 3px 9px;
      border-radius: 999px;
      color: #ffffff;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .badge.easy {
      background: #0f766e;
    }
    .badge.medium {
      background: #fbbf24;
      color: #17312f;
    }
    .badge.hard {
      background: #be123c;
    }
    .actions {
      display: grid;
      gap: 12px;
      width: 100%;
      max-width: 360px;
    }
    .activity {
      margin: 0;
      padding: 8px 14px;
      border-radius: 999px;
      background: var(--color-related);
      color: var(--text-muted);
      font-size: 0.85rem;
      text-align: center;
    }
    /* Phone: short, wide cards so Start is visible without scrolling */
    @media (max-width: 480px) {
      .home-menu {
        gap: 12px;
        padding: 12px 16px 20px;
      }
      h1 {
        font-size: 2.2rem;
      }
      .difficulty-grid {
        grid-template-columns: 1fr;
        gap: 10px;
      }
      .difficulty-card {
        grid-template-columns: auto 1fr;
        gap: 2px 14px;
        padding: 10px 14px;
      }
      .tiles {
        grid-row: span 2;
        align-self: center;
      }
    }
    @media (orientation: landscape) and (max-height: 500px) {
      .home-menu {
        gap: 7px;
        padding: 0 16px 6px;
      }
      h1 {
        font-size: 1.8rem;
      }
      .difficulty-card {
        gap: 4px;
        padding: 10px 14px;
      }
      .actions {
        grid-auto-flow: column;
        grid-auto-columns: 1fr;
        max-width: none;
      }
    }
  `],
})
export class HomeMenuComponent {
  private readonly router = inject(Router);
  private readonly engine = inject(SudokuEngineService);
  private readonly storage = inject(StorageService);

  readonly difficulties: Array<{ value: Difficulty; label: string; clues: string }> = [
    { value: 'easy', label: 'Easy', clues: '36+ Clues' },
    { value: 'medium', label: 'Medium', clues: '32 Clues' },
    { value: 'hard', label: 'Hard', clues: '24+ Clues' }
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
      // Newest save first
      const games = this.storage.getSavedGames()
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      return games[0] ?? null;
    } catch {
      return null;
    }
  }
}