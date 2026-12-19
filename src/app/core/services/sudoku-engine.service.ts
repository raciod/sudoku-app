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
import { Injectable } from '@angular/core';
import { Cell, Difficulty, GameState } from '../models/sudoku.models';

@Injectable({
  providedIn: 'root',
})
export class SudokuEngineService {
  // TODO (Mehdi): Create/hold active GameState (Signals or BehaviorSubject)
  // TODO (Mehdi): Implement startNewGame(difficulty: Difficulty): void
  // TODO (Mehdi): Implement loadGame(state: GameState): void
  // TODO (Mehdi): Implement setCellValue(row: number, col: number, value: number): void
  // TODO (Mehdi): Implement eraseCell(row: number, col: number): void
  // TODO (Mehdi): Implement validateBoard(board: Cell[][]): Cell[][]
  // TODO (Mehdi): Implement applyHint(): void
}


//test