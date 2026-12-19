import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Difficulty, PlayerStats } from '../../core/models/sudoku.models';
import { StorageService } from '../../core/services/storage.service';

@Component({
  selector: 'app-stats-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="stats-dashboard">
      <header class="page-header">
        <div>
          <h1>Statistics</h1>
          <p class="subtitle">Track your Sudoku completion rate, best times, and hints</p>
        </div>
        <nav class="nav-links" aria-label="Navigation">
          <a routerLink="/" class="btn-secondary">Home</a>
          <a routerLink="/load" class="btn-secondary">Saved Games</a>
        </nav>
      </header>

      <div class="kpi-grid">
        <article class="kpi-card">
          <span class="kpi-label">Games Played</span>
          <strong class="kpi-value">{{ stats().gamesPlayed }}</strong>
        </article>

        <article class="kpi-card">
          <span class="kpi-label">Win Rate</span>
          <strong class="kpi-value">{{ winRate() }}%</strong>
          <span class="kpi-sub">{{ stats().gamesWon }} Wins / {{ losses() }} Losses</span>
        </article>

        <article class="kpi-card">
          <span class="kpi-label">Total Hints Used</span>
          <strong class="kpi-value">{{ stats().totalHintsUsed }}</strong>
          <span class="kpi-sub">Avg {{ avgHintsPerGame() }} / game</span>
        </article>
      </div>

      <section class="best-times-panel" aria-label="Best times by difficulty">
        <h2>Best Times</h2>
        <div class="best-times-grid">
          @for (diff of difficulties; track diff.value) {
            <div class="best-time-card">
              <span class="diff-name">{{ diff.label }}</span>
              <strong class="time-value">
                {{ formatBestTime(stats().bestTimes[diff.value]) }}
              </strong>
            </div>
          }
        </div>
      </section>
    </section>
  `,
  styles: [`
    .stats-dashboard {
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
    .subtitle, .kpi-sub {
      color: var(--text-muted, #64748b);
      font-size: 0.9rem;
    }
    .nav-links {
      display: flex;
      gap: 0.65rem;
      flex-wrap: wrap;
    }
    .kpi-grid, .best-times-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
    }
    .kpi-card, .best-time-card {
      padding: 1.15rem;
      border-radius: 10px;
      border: 1px solid var(--border-color, #cbd5e1);
      background: var(--surface-card, #ffffff);
      display: grid;
      gap: 0.35rem;
    }
    .kpi-label, .diff-name {
      font-size: 0.85rem;
      color: var(--text-muted, #64748b);
    }
    .kpi-value, .time-value {
      font-size: 1.65rem;
      font-variant-numeric: tabular-nums;
    }
    .best-times-panel {
      display: grid;
      gap: 0.85rem;
    }
    .best-times-panel h2 {
      margin: 0;
      font-size: 1.15rem;
    }
    .btn-secondary {
      padding: 0.6rem 1rem;
      border-radius: 8px;
      font-weight: 600;
      text-decoration: none;
      border: 1px solid var(--border-color, #cbd5e1);
      color: inherit;
    }
  `]
})
export class StatsDashboardComponent {
  private readonly storage = inject(StorageService);

  readonly difficulties: Array<{ value: Difficulty; label: string }> = [
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' }
  ];

  readonly stats = signal<PlayerStats>(this.loadStatsSafe());

  readonly losses = computed(() =>
    Math.max(0, this.stats().gamesPlayed - this.stats().gamesWon)
  );

  readonly winRate = computed(() => {
    const { gamesPlayed, gamesWon } = this.stats();
    if (!gamesPlayed) return '0.0';
    return ((gamesWon / gamesPlayed) * 100).toFixed(1);
  });

  readonly avgHintsPerGame = computed(() => {
    const { gamesPlayed, totalHintsUsed } = this.stats();
    if (!gamesPlayed) return '0.0';
    return (totalHintsUsed / gamesPlayed).toFixed(1);
  });

  formatBestTime(seconds: number | null): string {
    if (seconds === null || seconds < 0) return '--:--';
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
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
}