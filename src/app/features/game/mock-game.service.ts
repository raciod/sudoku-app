/**
 * TEMPORARY practice engine for the board UI (Omar).
 * Lets the board run before Mehdi's SudokuEngineService is ready.
 * It has the same methods the board needs, so switching later is one line in
 * game-board.component.ts. Delete this file once the real engine is merged.
 */
import { Injectable, signal } from '@angular/core';
import { Cell, Difficulty, GameState } from '../../core/models/sudoku.models';

@Injectable({ providedIn: 'root' })
export class MockGameService {
  readonly state = signal<GameState | null>(null);

  startNewGame(difficulty: Difficulty): void {
    this.state.set({
      id: crypto.randomUUID(),
      difficulty,
      board: this.makePuzzle(difficulty),
      elapsedSeconds: 0,
      mistakes: 0,
      hintsUsed: 0,
      isCompleted: false,
      updatedAt: new Date().toISOString(),
    });
  }

  loadGame(state: GameState): void {
    this.state.set(state);
  }

  setCellValue(row: number, col: number, value: number): void {
    this.update((board, game) => {
      const cell = board[row][col];
      if (cell.isFixed) return;
      cell.value = value;
      cell.isHinted = false;
      if (value !== cell.solution) game.mistakes++;
    });
  }

  eraseCell(row: number, col: number): void {
    this.update((board) => {
      const cell = board[row][col];
      if (cell.isFixed) return;
      cell.value = 0;
      cell.isHinted = false;
    });
  }

  applyHint(): void {
    this.update((board, game) => {
      const cell = board.flat().find((c) => !c.isFixed && c.value !== c.solution);
      if (!cell) return;
      cell.value = cell.solution;
      cell.isHinted = true;
      game.hintsUsed++;
    });
  }

  tick(): void {
    const game = this.state();
    if (game && !game.isCompleted) {
      this.state.set({ ...game, elapsedSeconds: game.elapsedSeconds + 1 });
    }
  }

  // ---------- helpers ----------

  private update(change: (board: Cell[][], game: GameState) => void): void {
    const current = this.state();
    if (!current) return;
    const board = current.board.map((row) => row.map((cell) => ({ ...cell })));
    const game: GameState = { ...current, board, updatedAt: new Date().toISOString() };
    change(board, game);
    this.markConflicts(board);
    game.isCompleted = board.every((row) => row.every((c) => c.value === c.solution));
    this.state.set(game);
  }

  private markConflicts(board: Cell[][]): void {
    const cells = board.flat();
    for (const cell of cells) {
      cell.isInvalid =
        cell.value !== 0 &&
        cells.some(
          (other) =>
            other !== cell &&
            other.value === cell.value &&
            (other.row === cell.row ||
              other.col === cell.col ||
              (Math.floor(other.row / 3) === Math.floor(cell.row / 3) &&
                Math.floor(other.col / 3) === Math.floor(cell.col / 3))),
        );
    }
  }

  /** Quick valid puzzle: shuffled pattern board with random cells removed (not guaranteed unique). */
  private makePuzzle(difficulty: Difficulty): Cell[][] {
    const shuffle = <T>(items: T[]) => items.sort(() => Math.random() - 0.5);
    const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const bands = shuffle([0, 1, 2]);
    const rows = bands.flatMap((b) => shuffle([0, 1, 2]).map((r) => b * 3 + r));
    const stacks = shuffle([0, 1, 2]);
    const cols = stacks.flatMap((s) => shuffle([0, 1, 2]).map((c) => s * 3 + c));
    const emptyShare = { easy: 0.45, medium: 0.55, hard: 0.65 }[difficulty];

    return rows.map((r, rowIndex) =>
      cols.map((c, colIndex) => {
        const solution = digits[(r * 3 + Math.floor(r / 3) + c) % 9];
        const isFixed = Math.random() > emptyShare;
        return {
          row: rowIndex,
          col: colIndex,
          value: isFixed ? solution : 0,
          solution,
          isFixed,
          isInvalid: false,
          isHinted: false,
        };
      }),
    );
  }
}
