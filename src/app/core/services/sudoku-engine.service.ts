/**
 * OWNER: Mehdi (Person 2 — Game Engine, Validation & Hints)
 *
 * Holds the active game and all the game rules. Screens only read `state`
 * and call the methods below; they never change the board themselves.
 */
import { Injectable, computed, inject, signal } from '@angular/core';
import { Cell, Difficulty, GameState } from '../models/sudoku.models';
import { SudokuGeneratorService } from './sudoku-generator.service';

/** How many hints a player gets in one game. */
export const MAX_HINTS = 3;

/** The game is lost when the player makes this many mistakes. */
export const MAX_MISTAKES = 3;

@Injectable({
  providedIn: 'root',
})
export class SudokuEngineService {
  private readonly generator = inject(SudokuGeneratorService);
  private readonly currentGame = signal<GameState | null>(null);

  /** The active game (read-only for the screens), or null when no game is open. */
  readonly state = this.currentGame.asReadonly();

  /** True when the player reached the mistake limit. Nothing can be played after that. */
  readonly isGameOver = computed(() => (this.currentGame()?.mistakes ?? 0) >= MAX_MISTAKES);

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
    if (!game || !cell || game.isCompleted || this.isGameOver()) return;
    if (cell.isFixed || cell.value === value) return;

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
    if (!game || game.isCompleted || this.isGameOver()) return;
    if (game.hintsUsed >= MAX_HINTS) return;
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
    if (!game || game.isCompleted || this.isGameOver()) return;
    this.currentGame.set({ ...game, elapsedSeconds: game.elapsedSeconds + 1 });
  }

  /**
   * Return a copy of the board where every wrong number is marked.
   * Each puzzle has one solution, so each cell accepts only one answer. Checking for
   * duplicates is not enough: a wrong number can fit its row, column and box for now.
   */
  validateBoard(board: Cell[][]): Cell[][] {
    return board.map((row) =>
      row.map((cell) => ({
        ...cell,
        isInvalid: cell.value !== 0 && cell.value !== cell.solution,
      })),
    );
  }

  // ---------- helpers ----------

  /** Replace one cell, then re-check for wrong numbers and whether the puzzle is solved. */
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
