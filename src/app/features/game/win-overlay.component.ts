import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Difficulty } from '../../core/models/sudoku.models';

@Component({
	selector: 'app-win-overlay',
	standalone: true,
	imports: [CommonModule],
	template: `
    <div class="overlay-backdrop fade-in" role="dialog" aria-modal="true" aria-labelledby="win-title">
      <div class="overlay-card">
        <span class="badge">Puzzle Solved</span>
        <h2 id="win-title">Congratulations!</h2>

        <dl class="summary-grid">
          <div>
            <dt>Difficulty</dt>
            <dd>{{ difficulty() | titlecase }}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{{ formatDuration(elapsedSeconds()) }}</dd>
          </div>
          <div>
            <dt>Mistakes</dt>
            <dd>{{ mistakes() }}</dd>
          </div>
          <div>
            <dt>Hints Used</dt>
            <dd>{{ hintsUsed() }}</dd>
          </div>
        </dl>

        <div class="overlay-actions">
          <button type="button" class="btn primary" (click)="playAgain.emit()">
            Play Again
          </button>
          <button type="button" class="btn" (click)="goHome.emit()">
            Back to Home
          </button>
        </div>
      </div>
    </div>
  `,
	styles: [`
    .overlay-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.65);
      display: grid;
      place-items: center;
      padding: 1rem;
      z-index: 50;
    }
    .overlay-card {
      box-sizing: border-box;
      max-height: calc(100dvh - 2rem);
      overflow-y: auto;
      width: 100%;
      max-width: 420px;
      padding: 1.5rem;
      border-radius: 24px;
      border: 1px solid var(--border-color, #cbd5e1);
      background: var(--surface-card, #ffffff);
      color: inherit;
      display: grid;
      gap: 1rem;
      text-align: center;
    }
    .badge {
      justify-self: center;
      padding: 0.25rem 0.7rem;
      border-radius: 999px;
      font-size: 0.8rem;
      font-weight: 600;
      background: var(--color-hint-bg);
      color: var(--color-hint-text);
    }
    .overlay-card h2 {
      margin: 0;
    }
    .summary-grid {
      margin: 0;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.75rem;
      text-align: left;
    }
    .summary-grid div {
      padding: 0.65rem 0.8rem;
      border-radius: 14px;
      border: 1px solid var(--border-color, #cbd5e1);
    }
    .summary-grid dt {
      font-size: 0.78rem;
      color: var(--text-muted, #64748b);
    }
    .summary-grid dd {
      margin: 0.2rem 0 0;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    /* Phone on its side: four results on one row so the buttons stay visible */
    @media (orientation: landscape) and (max-height: 500px) {
      .overlay-card {
        max-width: 560px;
        gap: 0.6rem;
        padding: 1rem;
      }
      .summary-grid {
        grid-template-columns: repeat(4, 1fr);
      }
    }
    .overlay-actions {
      display: grid;
      gap: 0.65rem;
    }
  `]
})
export class WinOverlayComponent {
	readonly difficulty = input.required<Difficulty>();
	readonly elapsedSeconds = input.required<number>();
	readonly mistakes = input.required<number>();
	readonly hintsUsed = input.required<number>();

	readonly playAgain = output<void>();
	readonly goHome = output<void>();

	formatDuration(seconds: number): string {
		const safe = Math.max(0, Math.floor(seconds));
		const mins = Math.floor(safe / 60).toString().padStart(2, '0');
		const secs = (safe % 60).toString().padStart(2, '0');
		return `${mins}:${secs}`;
	}
}