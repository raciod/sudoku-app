/**
 * OWNER: Mehdi (Person 2 — Game Engine, Validation & Hints)
 * Branch: feat/game-engine
 *
 * YOUR RESPONSIBILITIES:
 * 1. Manage active game state (start new game from Rachid's generator, load a saved GameState).
 * 2. Handle cell value updates (`setCellValue(row, col, value)`):
 *    - Ignore edits on cells where `isFixed === true`.
 *    - Allow clearing/erasing (`value = 0`) on non-fixed cells.
 * 3. Run real-time conflict checks across row, column, and 3x3 box to update `isInvalid`.
 * 4. Implement hint logic (`applyHint()`): pick an empty or incorrect non-fixed cell, fill its
 *    `solution`, mark `isHinted = true`, clear `isInvalid = false`, and increment `hintsUsed`.
 * 5. Detect win completion (`isCompleted = true` when all 81 cells are filled and valid).
 */
//import { Injectable } from '@angular/core';
//import { Cell, Difficulty, GameState } from '../models/sudoku.models';

//@Injectable({
//  providedIn: 'root',
//})
//export class SudokuEngineService {
  // TODO (Mehdi): Create/hold active GameState (Signals or BehaviorSubject)
  // TODO (Mehdi): Implement startNewGame(difficulty: Difficulty): void
  // TODO (Mehdi): Implement loadGame(state: GameState): void
  // TODO (Mehdi): Implement setCellValue(row: number, col: number, value: number): void
  // TODO (Mehdi): Implement eraseCell(row: number, col: number): void
  // TODO (Mehdi): Implement validateBoard(board: Cell[][]): Cell[][]
  // TODO (Mehdi): Implement applyHint(): void
//}


//test



import { Injectable, signal, computed } from '@angular/core';
import { Cell, GameState, Difficulty } from '../../models/sudoku.models';

@Injectable({
  providedIn: 'root'
})
export class SudokuEngineService {

  // Active game state
  private readonly _gameState = signal<GameState | null>(null);

  readonly gameState = this._gameState.asReadonly();

  readonly isGameActive = computed(() => this.gameState() !== null);

  // --------------------------------------------------
  // 1. START A NEW GAME
  // --------------------------------------------------

  startNewGame(difficulty: Difficulty): void {
    const solution = this.generateSolution();
    const board = this.generateBoard(solution, difficulty);

    const game: GameState = {
      id: this.generateId(),
      difficulty,
      board,
      elapsedSeconds: 0,
      mistakes: 0,
      hintsUsed: 0,
      isCompleted: false,
      updatedAt: new Date().toISOString()
    };

    this._gameState.set(game);
  }

  // --------------------------------------------------
  // 2. LOAD AN EXISTING GAME
  // --------------------------------------------------

  loadGame(state: GameState): void {
    const board = state.board.map(row =>
      row.map(cell => ({ ...cell }))
    );

    this._gameState.set({
      ...state,
      board,
      updatedAt: new Date().toISOString()
    });
  }

  // --------------------------------------------------
  // 3. SET CELL VALUE
  // --------------------------------------------------

  setCellValue(row: number, col: number, value: number): void {
    const game = this._gameState();

    if (!game || game.isCompleted) return;
    if (!this.isValidPosition(row, col)) return;
    if (!Number.isInteger(value) || value < 0 || value > 9) return;

    const cell = game.board[row][col];

    // Fixed cells cannot be modified
    if (cell.isFixed) return;

    // No unnecessary updates
    if (cell.value === value) return;

    const board = game.board.map(r =>
      r.map(c => ({ ...c }))
    );

    board[row][col].value = value;
    board[row][col].isHinted = false;

    // Validate the updated board
    const validatedBoard = this.validateBoard(board);

    const updatedCell = validatedBoard[row][col];

    // Count an incorrect entry only once
    const newMistake =
      value !== 0 &&
      (value !== cell.solution || updatedCell.isInvalid);

    const updatedGame: GameState = {
      ...game,
      board: validatedBoard,
      mistakes: game.mistakes + (newMistake ? 1 : 0),
      updatedAt: new Date().toISOString()
    };

    this.updateCompletion(updatedGame);
  }

  // --------------------------------------------------
  // 4. ERASE CELL
  // --------------------------------------------------

  eraseCell(row: number, col: number): void {
    const game = this._gameState();

    if (!game || game.isCompleted) return;
    if (!this.isValidPosition(row, col)) return;

    const cell = game.board[row][col];

    if (cell.isFixed) return;

    const board = game.board.map(r =>
      r.map(c => ({ ...c }))
    );

    board[row][col].value = 0;
    board[row][col].isHinted = false;

    const validatedBoard = this.validateBoard(board);

    const updatedGame: GameState = {
      ...game,
      board: validatedBoard,
      updatedAt: new Date().toISOString()
    };

    this.updateCompletion(updatedGame);
  }

  // --------------------------------------------------
  // 5. VALIDATE BOARD
  // --------------------------------------------------

  validateBoard(board: Cell[][]): Cell[][] {

    const validated = board.map(row =>
      row.map(cell => ({
        ...cell,
        isInvalid: false
      }))
    );

    const markConflicts = (cells: Cell[]): void => {

      const seen = new Map<number, Cell[]>();

      for (const cell of cells) {

        if (cell.value === 0) continue;

        const existing = seen.get(cell.value) ?? [];

        existing.push(cell);

        seen.set(cell.value, existing);
      }

      for (const group of seen.values()) {

        if (group.length > 1) {
          for (const cell of group) {
            validated[cell.row][cell.col].isInvalid = true;
          }
        }
      }
    };

    // Check rows
    for (let row = 0; row < 9; row++) {
      markConflicts(validated[row]);
    }

    // Check columns
    for (let col = 0; col < 9; col++) {

      const column = validated.map(row => row[col]);

      markConflicts(column);
    }

    // Check 3x3 boxes
    for (let boxRow = 0; boxRow < 9; boxRow += 3) {
      for (let boxCol = 0; boxCol < 9; boxCol += 3) {

        const box: Cell[] = [];

        for (let r = boxRow; r < boxRow + 3; r++) {
          for (let c = boxCol; c < boxCol + 3; c++) {
            box.push(validated[r][c]);
          }
        }

        markConflicts(box);
      }
    }

    return validated;
  }

  // --------------------------------------------------
  // 6. APPLY HINT
  // --------------------------------------------------

  applyHint(): void {

    const game = this._gameState();

    if (!game || game.isCompleted) return;

    const candidates: Cell[] = [];

    for (const row of game.board) {
      for (const cell of row) {

        if (!cell.isFixed && cell.value !== cell.solution) {
          candidates.push(cell);
        }
      }
    }

    if (candidates.length === 0) return;

    // Select a random unsolved cell
    const selected =
      candidates[Math.floor(Math.random() * candidates.length)];

    const board = game.board.map(r =>
      r.map(c => ({ ...c }))
    );

    const cell = board[selected.row][selected.col];

    cell.value = cell.solution;
    cell.isHinted = true;
    cell.isInvalid = false;

    const validatedBoard = this.validateBoard(board);

    const updatedGame: GameState = {
      ...game,
      board: validatedBoard,
      hintsUsed: game.hintsUsed + 1,
      updatedAt: new Date().toISOString()
    };

    this.updateCompletion(updatedGame);
  }

  // --------------------------------------------------
  // 7. CHECK GAME COMPLETION
  // --------------------------------------------------

  private updateCompletion(game: GameState): void {

    const allCorrect = game.board.every(row =>
      row.every(cell =>
        cell.value !== 0 &&
        cell.value === cell.solution &&
        !cell.isInvalid
      )
    );

    this._gameState.set({
      ...game,
      isCompleted: allCorrect,
      updatedAt: new Date().toISOString()
    });
  }

  // --------------------------------------------------
  // 8. SUDOKU GENERATION
  // --------------------------------------------------

  private generateSolution(): number[][] {

    const grid = Array.from(
      { length: 9 },
      () => Array(9).fill(0)
    );

    const solve = (): boolean => {

      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {

          if (grid[row][col] !== 0) continue;

          const numbers = this.shuffle(
            [1, 2, 3, 4, 5, 6, 7, 8, 9]
          );

          for (const number of numbers) {

            if (this.canPlace(grid, row, col, number)) {

              grid[row][col] = number;

              if (solve()) return true;

              grid[row][col] = 0;
            }
          }

          return false;
        }
      }

      return true;
    };

    solve();

    return grid;
  }

  private generateBoard(
    solution: number[][],
    difficulty: Difficulty
  ): Cell[][] {

    const board: Cell[][] = solution.map((row, r) =>
      row.map((value, c) => ({
        row: r,
        col: c,
        value,
        solution: value,
        isFixed: true,
        isInvalid: false,
        isHinted: false
      }))
    );

    const clues: Record<Difficulty, number> = {
      easy: 40,
      medium: 32,
      hard: 26
    };

    const positions = this.shuffle(
      Array.from({ length: 81 }, (_, i) => i)
    );

    const cellsToRemove = 81 - clues[difficulty];

    for (const position of positions.slice(0, cellsToRemove)) {

      const row = Math.floor(position / 9);
      const col = position % 9;

      board[row][col].value = 0;
      board[row][col].isFixed = false;
    }

    return board;
  }

  // --------------------------------------------------
  // 9. HELPER METHODS
  // --------------------------------------------------

  private canPlace(
    grid: number[][],
    row: number,
    col: number,
    value: number
  ): boolean {

    for (let i = 0; i < 9; i++) {

      if (grid[row][i] === value) return false;
      if (grid[i][col] === value) return false;
    }

    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(col / 3) * 3;

    for (let r = startRow; r < startRow + 3; r++) {
      for (let c = startCol; c < startCol + 3; c++) {

        if (grid[r][c] === value) return false;
      }
    }

    return true;
  }

  private shuffle<T>(array: T[]): T[] {

    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {

      const j = Math.floor(Math.random() * (i + 1));

      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  private isValidPosition(row: number, col: number): boolean {
    return Number.isInteger(row) &&
      Number.isInteger(col) &&
      row >= 0 && row < 9 &&
      col >= 0 && col < 9;
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }
}
