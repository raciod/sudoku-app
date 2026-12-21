/**
 * OWNER: Omar (Person 3 — Main Board UI)
 *
 * The /game screen: status bar, 9x9 board, number pad and keyboard input,
 * plus Ossam's Pause and Win overlays.
 * Game rules live in SudokuEngineService; this component only handles UI and input.
 */
import { TitleCasePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Cell } from '../../core/models/sudoku.models';
import { StorageService } from '../../core/services/storage.service';
import { MAX_HINTS, MAX_MISTAKES, SudokuEngineService } from '../../core/services/sudoku-engine.service';
import { IconComponent } from '../../shared/icon.component';
import { ThemeToggleComponent } from '../../shared/theme-toggle.component';
import { GameOverOverlayComponent } from './game-over-overlay.component';
import { PauseOverlayComponent } from './pause-overlay.component';
import { WinOverlayComponent } from './win-overlay.component';

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [TitleCasePipe, IconComponent, ThemeToggleComponent, PauseOverlayComponent, WinOverlayComponent, GameOverOverlayComponent],
  host: { '(document:keydown)': 'onKeydown($event)' },
  template: `
    @if (game(); as g) {
      <!-- inert = nothing behind an open overlay can be clicked or focused -->
      <section class="game-screen" [inert]="paused() || isFinished()">
        <header class="status-bar">
          <span>Difficulty: <strong>{{ g.difficulty | titlecase }}</strong></span>
          <span>Time: <strong class="mono">{{ time() }}</strong></span>
          <span>Mistakes: <strong>{{ g.mistakes }} / {{ maxMistakes }}</strong></span>
          <span>Hints Used: <strong>{{ g.hintsUsed }} / {{ maxHints }}</strong></span>
          <div class="game-actions">
            <button type="button" class="btn small" (click)="pause()">
              <app-icon name="pause" /> Pause
            </button>
            <button type="button" class="btn small" (click)="saveAndExit()">
              <app-icon name="save" /> Save &amp; Exit
            </button>
            <button type="button" class="btn small" (click)="restart()">
              <app-icon name="restart" /> Restart
            </button>
            <app-theme-toggle />
          </div>
        </header>

        <!-- The numbers are hidden during a pause, so pausing gives no free thinking time -->
        <div class="board" [class.concealed]="paused()">
          @for (row of g.board; track $index) {
            @for (cell of row; track cell.col) {
              <button
                type="button"
                class="cell"
                [id]="cellId(cell.row, cell.col)"
                [attr.aria-label]="cellLabel(cell)"
                [class.fixed]="cell.isFixed"
                [class.box-right]="cell.col === 2 || cell.col === 5"
                [class.box-bottom]="cell.row === 2 || cell.row === 5"
                [class.related]="isRelated(cell.row, cell.col)"
                [class.same-number]="isSameNumber(cell)"
                [class.hinted]="cell.isHinted"
                [class.invalid]="cell.isInvalid"
                [class.selected]="isSelected(cell.row, cell.col)"
                (click)="selectCell(cell.row, cell.col)"
              >
                {{ cell.value !== 0 ? cell.value : '' }}
                @if (cell.isHinted) {
                  <app-icon name="hint" class="hint-mark" />
                }
              </button>
            }
          }
        </div>

        <!-- Number pad, Erase and Hint: all switched off once the game is won or lost.
             Hint also switches off when all hints are used. -->
        <div class="controls">
          @for (n of numbers; track n) {
            <button type="button" class="btn control" [disabled]="isFinished()" (click)="enterNumber(n)">
              {{ n }}
            </button>
          }
          <button type="button" class="btn control" [disabled]="isFinished()" (click)="erase()">
            <app-icon name="erase" /> Erase
          </button>
          <button
            type="button"
            class="btn control hint"
            [disabled]="isFinished() || g.hintsUsed >= maxHints"
            (click)="hint()"
          >
            <app-icon name="hint" /> Hint
          </button>
        </div>
      </section>

      @if (g.isCompleted) {
        <app-win-overlay
          [difficulty]="g.difficulty"
          [elapsedSeconds]="g.elapsedSeconds"
          [mistakes]="g.mistakes"
          [hintsUsed]="g.hintsUsed"
          (playAgain)="playAgain()"
          (goHome)="goHome()"
        />
      } @else if (isGameOver()) {
        <app-game-over-overlay
          [mistakes]="g.mistakes"
          (tryAgain)="restart()"
          (newGame)="playAgain()"
          (goHome)="goHome()"
        />
      } @else if (paused()) {
        <app-pause-overlay
          [difficulty]="g.difficulty"
          [elapsedSeconds]="g.elapsedSeconds"
          [mistakes]="g.mistakes"
          (resume)="resume()"
          (saveAndExit)="saveAndExit()"
          (restart)="restart()"
        />
      }
    }
  `,
  styles: [`
    .game-screen {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      padding-bottom: 24px;
    }
    .status-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 8px 20px;
      box-sizing: border-box;
      width: 100%;
      padding: 10px max(12px, calc((100% - 900px) / 2));
      border-bottom: 1px solid var(--color-line);
      background: var(--color-surface);
      font-size: 0.9rem;
    }
    .game-actions, .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .game-actions {
      margin-left: auto;
    }
    .controls {
      padding: 0 12px;
    }
    @media (max-width: 760px) {
      .game-actions {
        margin: 0;
      }
    }
    /* The board shrinks with the screen, up to 450px */
    .board {
      display: grid;
      grid-template-columns: repeat(9, minmax(0, 1fr));
      box-sizing: border-box;
      width: calc(100% - 24px);
      max-width: 450px;
      overflow: hidden;
      border: 2px solid var(--color-line-strong);
      border-radius: 6px;
    }
    .board.concealed {
      visibility: hidden;
    }
    .cell {
      position: relative;
      box-sizing: border-box;
      aspect-ratio: 1;
      padding: 0;
      border: 0 solid var(--color-line);
      border-width: 0 1px 1px 0;
      background: var(--color-surface);
      font-size: clamp(16px, 5vw, 22px);
      color: var(--color-user);
      cursor: pointer;
    }
    .cell.box-right {
      border-right: 2px solid var(--color-line-strong);
    }
    .cell.box-bottom {
      border-bottom: 2px solid var(--color-line-strong);
    }
    /* Order matters: a later rule wins when a cell has several states */
    .cell.fixed {
      color: var(--color-text);
      font-weight: 700;
    }
    .cell.related {
      background: var(--color-related);
    }
    .cell.same-number {
      background: var(--color-selected);
    }
    .cell.hinted {
      background: var(--color-hint-bg);
      color: var(--color-hint-text);
    }
    .cell.invalid {
      background: var(--color-invalid-bg);
      color: var(--color-invalid);
    }
    .hint-mark {
      position: absolute;
      top: 3px;
      right: 3px;
      font-size: 10px;
    }
    .cell.selected {
      outline: 2px solid var(--color-primary);
      outline-offset: -2px;
    }
    .control {
      min-width: 40px;
      padding: 0 12px;
    }
    .control.hint {
      border-color: var(--color-hint);
      background: var(--color-hint-bg);
      color: var(--color-hint-text);
    }
  `],
})
export class GameBoardComponent implements OnInit, OnDestroy {
  private readonly engine = inject(SudokuEngineService);
  private readonly storage = inject(StorageService);
  private readonly router = inject(Router);
  private timerId?: ReturnType<typeof setInterval>;

  readonly game = this.engine.state;
  readonly selected = signal<{ row: number; col: number } | null>(null);
  readonly paused = signal(false);

  /** Labels for the number pad buttons. */
  readonly numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  readonly maxHints = MAX_HINTS;
  readonly maxMistakes = MAX_MISTAKES;

  readonly isGameOver = this.engine.isGameOver;
  /** Won or lost: no more moves. */
  readonly isFinished = computed(() => this.isGameOver() || !!this.game()?.isCompleted);

  /** Timer text, for example 04:27. */
  readonly time = computed(() => {
    const seconds = this.game()?.elapsedSeconds ?? 0;
    const mm = Math.floor(seconds / 60).toString().padStart(2, '0');
    const ss = (seconds % 60).toString().padStart(2, '0');
    return `${mm}:${ss}`;
  });

  /** Number in the selected cell (0 = empty cell or nothing selected). */
  private readonly selectedValue = computed(() => {
    const sel = this.selected();
    return sel ? (this.game()?.board[sel.row][sel.col].value ?? 0) : 0;
  });

  ngOnInit(): void {
    // Home and Saved Games start the game first. This covers opening /game directly.
    if (!this.game()) this.engine.startNewGame('easy');

    this.timerId = setInterval(() => {
      if (!this.paused()) this.engine.tick(); // the engine ignores ticks after a win or loss
    }, 1000);
  }

  ngOnDestroy(): void {
    clearInterval(this.timerId);
  }

  // ---------- playing ----------

  selectCell(row: number, col: number): void {
    this.selected.set({ row, col });
  }

  /** Put a number in the selected cell. The engine decides if it is allowed. */
  enterNumber(value: number): void {
    const sel = this.selected();
    if (sel) this.play(() => this.engine.setCellValue(sel.row, sel.col, value));
  }

  /** Clear the selected cell. */
  erase(): void {
    const sel = this.selected();
    if (sel) this.engine.eraseCell(sel.row, sel.col);
  }

  /** Ask the engine to fill in one correct number. */
  hint(): void {
    this.play(() => this.engine.applyHint());
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (this.paused() || this.isFinished()) return;

    // event.code also makes the top number row work on AZERTY keyboards without Shift
    const digit = /^[1-9]$/.test(event.key)
      ? event.key
      : /^Digit([1-9])$/.exec(event.code)?.[1];

    if (digit) this.enterNumber(Number(digit));
    else if (event.key === 'Backspace' || event.key === 'Delete') this.erase();
    else if (event.key === 'ArrowUp') this.moveSelection(-1, 0);
    else if (event.key === 'ArrowDown') this.moveSelection(1, 0);
    else if (event.key === 'ArrowLeft') this.moveSelection(0, -1);
    else if (event.key === 'ArrowRight') this.moveSelection(0, 1);
    else return;

    event.preventDefault(); // stop the arrow keys from scrolling the page
  }

  // ---------- pause, save, restart, win ----------

  pause(): void {
    this.paused.set(true);
  }

  resume(): void {
    this.paused.set(false);
  }

  saveAndExit(): void {
    const game = this.game();
    if (game) this.storage.saveGame({ ...game, updatedAt: new Date().toISOString() });
    this.goHome();
  }

  /** Restarting after making progress counts as a loss in the statistics. */
  restart(): void {
    const game = this.game();
    if (!game) return;
    // A lost game is already in the statistics, so don't ask or count it again
    const hasProgress = !this.isGameOver() && (
      game.mistakes > 0 ||
      game.hintsUsed > 0 ||
      game.board.flat().some((cell) => !cell.isFixed && cell.value !== 0)
    );

    if (hasProgress) {
      if (!confirm('Restart this puzzle? Your progress is lost and it counts as a loss.')) return;
      this.storage.recordGameResult(game, false);
    }
    this.engine.restartGame();
    this.resetScreen();
  }

  playAgain(): void {
    this.engine.startNewGame(this.game()?.difficulty ?? 'easy');
    this.resetScreen();
  }

  goHome(): void {
    void this.router.navigate(['/']);
  }

  // ---------- cell states used by the template ----------

  cellId(row: number, col: number): string {
    return `cell-${row}-${col}`;
  }

  /** Text for screen readers. */
  cellLabel(cell: Cell): string {
    const state = cell.isInvalid ? ', wrong' : cell.isFixed ? ', clue' : cell.isHinted ? ', hint' : '';
    return `Row ${cell.row + 1}, column ${cell.col + 1}, ${cell.value || 'empty'}${state}`;
  }

  isSelected(row: number, col: number): boolean {
    const sel = this.selected();
    return sel !== null && sel.row === row && sel.col === col;
  }

  isRelated(row: number, col: number): boolean {
    const sel = this.selected();
    if (sel === null) return false;
    const sameBox =
      Math.floor(sel.row / 3) === Math.floor(row / 3) &&
      Math.floor(sel.col / 3) === Math.floor(col / 3);
    return sel.row === row || sel.col === col || sameBox;
  }

  isSameNumber(cell: Cell): boolean {
    return cell.value !== 0 && cell.value === this.selectedValue();
  }

  // ---------- helpers ----------

  /** Run a move and, if it wins or loses the game, save the result exactly once. */
  private play(move: () => void): void {
    if (this.isFinished()) return;
    move();
    const game = this.game();
    if (game && this.isFinished()) {
      this.storage.recordGameResult(game, game.isCompleted);
      this.storage.deleteSavedGame(game.id); // a finished game can't be resumed
    }
  }

  private moveSelection(rowStep: number, colStep: number): void {
    const sel = this.selected();
    // The first arrow press selects the top-left cell; after that, stop at the edges
    const row = sel ? Math.min(8, Math.max(0, sel.row + rowStep)) : 0;
    const col = sel ? Math.min(8, Math.max(0, sel.col + colStep)) : 0;
    this.selectCell(row, col);
    document.getElementById(this.cellId(row, col))?.focus();
  }

  private resetScreen(): void {
    this.selected.set(null);
    this.paused.set(false);
  }
}
