import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Difficulty } from '../../core/models/sudoku.models';

@Component({
	selector: 'app-pause-overlay',
	standalone: true,
	imports: [CommonModule],
	template: `
    <div class="overlay-backdrop" role="dialog" aria-modal="true" aria-labelledby="pause-title">
      <div class="overlay-card">
        <h2 id="pause-title">Game Paused</h2>
        <p class="meta">
          {{ difficulty() | titlecase }} · Time {{ formatDuration(elapsedSeconds()) }} · Mistakes {{ mistakes() }}
        </p>

        <div class="overlay-actions">
          <button type="button" class="btn-primary" (click)="resume.emit()">
            Resume
          </button>
          <button type="button" class="btn-secondary" (click)="saveAndExit.emit()">
            Save &amp; Exit to Home
          </button>
          <button type="button" class="btn-danger" (click)="restart.emit()">
            Restart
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
      width: 100%;
      max-width: 400px;
      padding: 1.5rem;
      border-radius: 12px;
      border: 1px solid var(--border-color, #cbd5e1);
      background: var(--surface-card, #ffffff);
      color: inherit;
      display: grid;
      gap: 1rem;
      text-align: center;
    }
    .overlay-card h2 {
      margin: 0;
    }
    .meta {
      margin: 0;
      font-size: 0.92rem;
      color: var(--text-muted, #64748b);
    }
    .overlay-actions {
      display: grid;
      gap: 0.65rem;
      margin-top: 0.25rem;
    }
    .btn-primary, .btn-secondary, .btn-danger {
      padding: 0.7rem 1rem;
      border-radius: 8px;
      font-weight: 600;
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
export class PauseOverlayComponent {
	readonly difficulty = input.required<Difficulty>();
	readonly elapsedSeconds = input.required<number>();
	readonly mistakes = input.required<number>();

	readonly resume = output<void>();
	readonly saveAndExit = output<void>();
	readonly restart = output<void>();

	formatDuration(seconds: number): string {
		const safe = Math.max(0, Math.floor(seconds));
		const mins = Math.floor(safe / 60).toString().padStart(2, '0');
		const secs = (safe % 60).toString().padStart(2, '0');
		return `${mins}:${secs}`;
	}
}