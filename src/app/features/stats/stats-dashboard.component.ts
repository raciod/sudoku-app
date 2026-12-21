import { Component, computed, inject, signal } from '@angular/core';
import { Difficulty, PlayerStats } from '../../core/models/sudoku.models';
import { StorageService } from '../../core/services/storage.service';
import { MAX_HINTS } from '../../core/services/sudoku-engine.service';
import { IconComponent } from '../../shared/icon.component';
import { TopNavComponent } from '../../shared/top-nav.component';
import { SavedGamesListComponent } from '../load-game/saved-games-list.component';

@Component({
  selector: 'app-stats-dashboard',
  standalone: true,
  imports: [IconComponent, TopNavComponent, SavedGamesListComponent],
  template: `
    <app-top-nav />
    <main class="page stats-dashboard">
      <h1>Statistics &amp; Saved Games</h1>

      <div class="kpi-grid">
        <article class="card">
          <span class="muted label"><app-icon name="saved" /> Games Played</span>
          <strong class="value">{{ stats().gamesPlayed }}</strong>
          <span class="muted">{{ stats().gamesWon }} completed</span>
        </article>

        <article class="card">
          <span class="muted label"><app-icon name="trend" /> Win Rate</span>
          <strong class="value">{{ winRate() }}%</strong>
          <span class="meter"><span [style.width.%]="winRate()"></span></span>
          <span class="muted">{{ stats().gamesWon }} Wins / {{ losses() }} Losses</span>
        </article>

        <article class="card">
          <span class="muted label"><app-icon name="clock" /> Best Times</span>
          @for (diff of difficulties; track diff.value) {
            <span class="best-time">
              {{ diff.label }}:
              <span class="mono">{{ formatBestTime(stats().bestTimes[diff.value]) }}</span>
            </span>
          }
        </article>

        <article class="card">
          <span class="muted label"><app-icon name="hint" /> Total Hints</span>
          <strong class="value">{{ stats().totalHintsUsed }} used</strong>
          <!-- Full bar = the player uses every hint in every game -->
          <span class="meter"><span [style.width.%]="hintUsage()"></span></span>
          <span class="muted">avg {{ avgHintsPerGame() }} / game</span>
        </article>
      </div>

      <app-saved-games-list />
    </main>
  `,
  styles: [`
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 14px;
    }
    .card {
      display: grid;
      align-content: start;
      gap: 8px;
    }
    .label {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .value {
      font-size: 1.8rem;
      font-weight: 900;
    }
    .best-time {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
    }
    .meter {
      height: 10px;
      overflow: hidden;
      border-radius: 999px;
      background: var(--color-line);
    }
    .meter span {
      display: block;
      height: 100%;
      background: var(--color-user);
    }
    /* Phone: two cards per row */
    @media (max-width: 480px) {
      .kpi-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .card {
        padding: 12px;
      }
      .value {
        font-size: 1.5rem;
      }
    }
  `],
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

  /** Hints used as a percentage of the hints available, at most 100. */
  readonly hintUsage = computed(() =>
    Math.min(100, (Number(this.avgHintsPerGame()) / MAX_HINTS) * 100)
  );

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