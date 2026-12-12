/**
 * OWNER: Zakaria (Person 5 — Save/Load, Stats Storage & Integration/QA)
 * Branch: feat/storage-and-integration
 *
 * YOUR RESPONSIBILITIES:
 * 1. Save and load active/saved `GameState` objects (e.g., in `localStorage` and/or `/api`
 *    if adding backend persistence).
 * 2. Persist and update `PlayerStats` across sessions (`gamesPlayed`, `gamesWon`,
 *    `bestTimes`, `totalHintsUsed`).
 * 3. Coordinate PR merges, route wiring, and unit/integration tests (`*.spec.ts`).
 */
import { Injectable } from '@angular/core';
import { GameState, PlayerStats } from '../models/sudoku.models';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  // TODO (Zakaria): Implement saveGame(state: GameState): void
  // TODO (Zakaria): Implement getSavedGames(): GameState[]
  // TODO (Zakaria): Implement deleteSavedGame(id: string): void
  // TODO (Zakaria): Implement getStats(): PlayerStats
  // TODO (Zakaria): Implement recordGameResult(state: GameState, won: boolean): PlayerStats
}
