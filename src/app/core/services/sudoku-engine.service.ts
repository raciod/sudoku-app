/**
 * OWNER: Mehdi (Person 2 — Game Engine, Validation & Hints)
 *
 * Holds the active game and all the game rules. Screens only read `state`
 * and call the methods below; they never change the board themselves.
 */
import { Injectable, inject, signal } from '@angular/core';
import { Cell, Difficulty, GameState } from '../models/sudoku.models';
import { SudokuGeneratorService } from './sudoku-generator.service';

/** How many hints a player gets in one game. */
export const MAX_HINTS = 3;

@Injectable({
  providedIn: 'root',
})
export class SudokuEngineService {
  private readonly generator = inject(SudokuGeneratorService);
  private readonly currentGame = signal<GameState | null>(null);

  /** The active game (read-only for the screens), or null when no game is open. */
  readonly state = this.currentGame.asReadonly();

  startNewGame(difficulty: Difficulty): void {
    this.currentGame.set({
      id: crypto.randomUUID(),
      difficulty,
      board: this.generator.generatePuzzle(difficulty),
      elapsedSeconds: 0,
      mistakes: 0,
      hintsUsed: 0,
      isCompleted: false,
      updatedAt: new Date().toISOString(),
    });
  }

  loadGame(state: GameState): void {
    this.currentGame.set({ ...state, board: this.validateBoard(state.board) });
  }

  /** Start the same puzzle again: clear the player's cells and all counters. */
  restartGame(): void {
    const game = this.currentGame();
    if (!game) return;
    const board = game.board.map((row) =>
      row.map((cell) => (cell.isFixed ? { ...cell } : { ...cell, value: 0, isHinted: false })),
    );
    this.currentGame.set({
      ...game,
      board: this.validateBoard(board),
      elapsedSeconds: 0,
      mistakes: 0,
      hintsUsed: 0,
      isCompleted: false,
      updatedAt: new Date().toISOString(),
    });
  }

  /** Put 1-9 in a cell (0 clears it). Fixed clues never change. */
  setCellValue(row: number, col: number, value: number): void {
    if (!Number.isInteger(value) || value < 0 || value > 9) return;
    const game = this.currentGame();
    const cell = game?.board[row]?.[col];
    if (!game || !cell || game.isCompleted || cell.isFixed || cell.value === value) return;

    // Each puzzle has one solution, so any other number is a mistake.
    const isMistake = value !== 0 && value !== cell.solution;
    this.updateCell(
      game,
      { ...cell, value, isHinted: false },
      { mistakes: game.mistakes + (isMistake ? 1 : 0) },
    );
  }

  eraseCell(row: number, col: number): void {
    this.setCellValue(row, col, 0);
  }

  /** Fill one random empty or wrong cell with its correct number, up to MAX_HINTS times per game. */
  applyHint(): void {
    const game = this.currentGame();
    if (!game || game.isCompleted || game.hintsUsed >= MAX_HINTS) return;
    const unsolved = game.board.flat().filter((c) => !c.isFixed && c.value !== c.solution);
    if (unsolved.length === 0) return;

    const cell = unsolved[Math.floor(Math.random() * unsolved.length)];
    this.updateCell(
      game,
      { ...cell, value: cell.solution, isHinted: true },
      { hintsUsed: game.hintsUsed + 1 },
    );
  }

  /** Add one second to the timer. The board calls this while the game is running. */
  tick(): void {
    const game = this.currentGame();
    if (!game || game.isCompleted) return;
    this.currentGame.set({ ...game, elapsedSeconds: game.elapsedSeconds + 1 });
  }

  /** Return a copy of the board where every duplicate in a row, column or box is marked. */
  validateBoard(board: Cell[][]): Cell[][] {
    const cells = board.flat();
    return board.map((row) =>
      row.map((cell) => ({
        ...cell,
        isInvalid: cell.value !== 0 && cells.some((other) => this.isConflict(cell, other)),
      })),
    );
  }

  // ---------- helpers ----------

  private isConflict(a: Cell, b: Cell): boolean {
    if (a.row === b.row && a.col === b.col) return false; // same cell
    if (a.value !== b.value) return false;
    const sameBox =
      Math.floor(a.row / 3) === Math.floor(b.row / 3) &&
      Math.floor(a.col / 3) === Math.floor(b.col / 3);
    return a.row === b.row || a.col === b.col || sameBox;
  }

  /** Replace one cell, then re-check conflicts and whether the puzzle is solved. */
  private updateCell(game: GameState, changed: Cell, counters: Partial<GameState>): void {
    const board = this.validateBoard(
      game.board.map((row) =>
        row.map((cell) => (cell.row === changed.row && cell.col === changed.col ? changed : cell)),
      ),
    );
    this.currentGame.set({
      ...game,
      ...counters,
      board,
      isCompleted: board.flat().every((cell) => cell.value === cell.solution),
      updatedAt: new Date().toISOString(),
    });
  }
}
