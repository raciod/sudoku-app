/**
 * SHARED DATA MODELS (Used across the whole team)
 * Keep this file stable. If a field needs to change, coordinate with the team
 * and Zakaria (integration/QA) before editing.
 */

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Cell {
  row: number;        // 0 to 8
  col: number;        // 0 to 8
  value: number;      // 0 = empty cell, 1-9 = number shown on the board
  solution: number;   // 1-9 = true solved number for this cell
  isFixed: boolean;   // true = starter clue (cannot be edited or erased)
  isInvalid: boolean; // true = conflicts with row, column, or 3x3 box
  isHinted: boolean;  // true = revealed using a hint
}

export interface GameState {
  id: string;
  difficulty: Difficulty;
  board: Cell[][];        // 9x9 grid of Cell objects
  elapsedSeconds: number; // Timer in seconds
  mistakes: number;       // Count of invalid moves/mistakes
  hintsUsed: number;      // Count of hints used in this game
  isCompleted: boolean;   // true once all 81 cells match the solution
  updatedAt: string;      // ISO timestamp string
}

export interface PlayerStats {
  gamesPlayed: number;
  gamesWon: number;
  bestTimes: Record<Difficulty, number | null>; // Fastest completion in seconds, or null
  totalHintsUsed: number;
}
