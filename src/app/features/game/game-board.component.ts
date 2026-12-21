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
          <span>Mistakes: <strong [class.danger]="g.mistakes >= maxMistakes - 1">{{ g.mistakes }} / {{ maxMistakes }}</strong></span>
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
                [style.grid-row]="gridLine(cell.row)"
                [style.grid-column]="gridLine(cell.col)"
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
            <button
              type="button"
              class="btn control"
              [disabled]="isFinished() || doneNumbers().includes(n)"
              (click)="enterNumber(n)"
            >
              {{ n }}
            </button>
          }
          <button type="button" class="btn control wide" [disabled]="isFinished()" (click)="erase()">
            <app-icon name="erase" /> Erase
          </button>
          <button
            type="button"
            class="btn control wide hint"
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
      gap: 8px;
      box-sizing: border-box;
      width: 100%;
      padding: 10px max(12px, calc((100% - 960px) / 2)) 0;
      font-size: 0.9rem;
    }
    .game-actions, .controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .status-bar > span {
      padding: 5px 12px;
      border-radius: 999px;
      background: var(--color-related);
    }
    .game-actions {
      margin-left: auto;
    }
    .controls {
      padding: 0 12px;
    }
    @media (max-width: 960px) {
      .game-actions {
        margin: 0;
      }
    }
    /* The board shrinks with the screen, up to 450px */
    .board {
      /* 9 cells plus 2 narrow empty tracks that separate the 3x3 boxes */
      --cells: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr);
      --rows: auto auto auto;
      display: grid;
      grid-template-columns: var(--cells) 3px var(--cells) 3px var(--cells);
      grid-template-rows: var(--rows) 3px var(--rows) 3px var(--rows);
      gap: 3px;
      box-sizing: border-box;
      width: calc(100% - 16px);
      max-width: 480px;
      padding: 9px;
      border-radius: 22px;
      background: var(--color-board);
      box-shadow: var(--shadow);
    }
    .board.concealed {
      visibility: hidden;
    }
    .cell {
      position: relative;
      box-sizing: border-box;
      aspect-ratio: 1;
      padding: 0;
      border: none;
      border-radius: 9px;
      background: var(--color-surface);
      font-size: clamp(17px, 5.2vw, 25px);
      line-height: 1; /* a taller line would stretch small cells */
      font-weight: 700;
      color: var(--color-user);
      cursor: pointer;
    }
    /* Order matters: a later rule wins when a cell has several states */
    .cell.fixed {
      color: var(--color-text);
      font-weight: 900;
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
      animation: pop 0.3s;
    }
    .cell.invalid {
      background: var(--color-invalid-bg);
      color: var(--color-invalid);
      animation: shake 0.3s;
    }
    .danger {
      color: var(--color-invalid);
    }
    @keyframes pop {
      from { transform: scale(0.7); }
    }
    @keyframes shake {
      25% { transform: translateX(-4px); }
      75% { transform: translateX(4px); }
    }
    /* Keep the keyboard outline inside the cell, or the next cells cover it */
    .cell:focus-visible {
      outline-offset: -2px;
    }
    .hint-mark {
      position: absolute;
      top: 3px;
      right: 3px;
      font-size: 10px;
    }
    .cell.selected {
      outline: 3px solid var(--color-primary);
      outline-offset: -3px;
    }
    .control {
      min-width: 46px;
      padding: 0 12px;
      font-size: 1.1rem;
    }
    .control.hint {
      border-color: var(--color-hint);
      background: var(--color-hint-bg);
      color: var(--color-hint-text);
    }
    /* Phone, upright or on its side: small header, 1-9 on one row, big Erase and Hint */
    @media (max-width: 480px), (orientation: landscape) and (max-height: 500px) {
      .game-screen {
        gap: 10px;
        padding-bottom: 8px;
      }
      .status-bar {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
        padding: 8px 8px 0;
      }
      .status-bar > span {
        display: grid;
        padding: 4px 2px;
        border-radius: 12px;
        font-size: 0.75rem;
        line-height: 1.25;
        text-align: center;
      }
      .status-bar strong {
        font-size: 0.95rem;
      }
      .game-actions {
        grid-column: 1 / -1;
        flex-wrap: nowrap;
      }
      .game-actions .btn {
        padding: 0 10px;
        white-space: nowrap;
      }
      .game-actions .btn app-icon {
        display: none;
      }
      .hint-mark {
        top: 1px;
        right: 1px;
        font-size: 8px;
      }
      /* Never taller than the space left between the header and the buttons */
      .board {
        max-width: min(480px, 100dvh - 226px);
        padding: 6px;
        border-radius: 16px;
      }
      .controls {
        display: grid;
        grid-template-columns: repeat(18, 1fr);
        gap: 6px 3px;
        box-sizing: border-box;
        width: 100%;
        padding: 0 8px;
      }
      .control {
        grid-column: span 2;
        min-width: 0;
        min-height: 44px;
        padding: 0;
      }
      .control.wide {
        grid-column: span 9;
      }
    }
    /* Phone on its side: board on the left, everything else on the right */
    @media (orientation: landscape) and (max-height: 500px) {
      .game-screen {
        display: grid;
        grid-template-columns: auto minmax(0, 420px);
        justify-content: center;
        align-content: center;
        min-height: 100dvh;
        box-sizing: border-box;
        padding: 0;
      }
      .status-bar {
        grid-area: 1 / 2;
        align-self: end;
      }
      .board {
        grid-area: 1 / 1 / 3 / 2;
        width: calc(100dvh - 12px);
        max-width: 50vw;
      }
      .cell {
        font-size: clamp(16px, 5.6dvh, 24px);
      }
      .controls {
        grid-area: 2 / 2;
        align-self: start;
      }
    }
    /* Very narrow phones */
    @media (max-width: 350px) {
      .game-actions {
        gap: 5px;
      }
      .game-actions .btn {
        padding: 0 7px;
        font-size: 0.82rem;
      }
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

  /** Numbers already placed correctly 9 times: their buttons switch off. */
  readonly doneNumbers = computed(() => {
    const correct = (this.game()?.board.flat() ?? []).filter((c) => c.value === c.solution);
    return this.numbers.filter((n) => correct.filter((c) => c.value === n).length === 9);
  });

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

  /** Grid line of a row or column, skipping the empty track after each 3x3 box. */
  gridLine(index: number): number {
    return index + Math.floor(index / 3) + 1;
  }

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
