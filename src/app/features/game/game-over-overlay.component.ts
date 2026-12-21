/** Shown when the player reaches the mistake limit. */
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-game-over-overlay',
  standalone: true,
  template: `
    <div class="overlay-backdrop fade-in" role="dialog" aria-modal="true" aria-labelledby="over-title">
      <div class="card overlay-card">
        <h2 id="over-title">Game Over</h2>
        <p class="muted">You made {{ mistakes() }} mistakes. This game counts as a loss.</p>
        <button type="button" class="btn primary" (click)="tryAgain.emit()">Try Again</button>
        <button type="button" class="btn" (click)="newGame.emit()">New Puzzle</button>
        <button type="button" class="btn" (click)="goHome.emit()">Back to Home</button>
      </div>
    </div>
  `,
  styles: [`
    .overlay-backdrop {
      position: fixed;
      inset: 0;
      z-index: 50;
      display: grid;
      place-items: center;
      padding: 1rem;
      background: rgba(15, 23, 42, 0.65);
    }
    .overlay-card {
      box-sizing: border-box;
      max-height: calc(100dvh - 2rem);
      overflow-y: auto;
      display: grid;
      gap: 0.75rem;
      width: 100%;
      max-width: 400px;
      padding: 1.5rem;
      text-align: center;
    }
    h2 {
      margin: 0;
      color: var(--color-invalid);
    }
    p {
      margin: 0 0 0.25rem;
    }
  `],
})
export class GameOverOverlayComponent {
  readonly mistakes = input.required<number>();

  /** Same puzzle from the beginning. */
  readonly tryAgain = output<void>();
  /** Different puzzle, same difficulty. */
  readonly newGame = output<void>();
  readonly goHome = output<void>();
}
