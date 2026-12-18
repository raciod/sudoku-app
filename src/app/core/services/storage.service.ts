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
import { GameState, PlayerStats, Difficulty } from '../models/sudoku.models';

@Injectable({
  providedIn: 'root',
})
export class StorageService {
  // TODO (Zakaria): Implement saveGame(state: GameState): void
  saveGame(state: GameState): void {
    const games = this.getSavedGames();

    const index = games.findIndex(game => game.id === state.id);

    if (index !== -1) {
      games[index] = state;
    } else {
      games.push(state);
    }

    localStorage.setItem('sudoku_saved_games', JSON.stringify(games));
  }
  // TODO (Zakaria): Implement getSavedGames(): GameState[]
  getSavedGames(): GameState[] {
    const data = localStorage.getItem('sudoku_saved_games');

    return data ? JSON.parse(data) : [];
  }

  // TODO (Zakaria): Implement deleteSavedGame(id: string): void

  deleteSavedGame(id: string): void {
    const games = this.getSavedGames();

    const index = games.findIndex(game => game.id === id);

    if (index !== -1) {
      games.splice(index, 1);
    }

    localStorage.setItem('sudoku_saved_games', JSON.stringify(games));
  }

  // TODO (Zakaria): Implement getStats(): PlayerStats
  getStats(): PlayerStats {
    const data = localStorage.getItem('sudoku_stats');

    if (data) {
      return JSON.parse(data);
    }

    return {
      gamesPlayed: 0,
      gamesWon: 0,
      bestTimes: {
        easy: null,
        medium: null,
        hard: null
      },
      totalHintsUsed: 0
    };
  }

  // TODO (Zakaria): Implement recordGameResult(state: GameState, won: boolean): PlayerStats
  recordGameResult(state: GameState, won: boolean): PlayerStats {
      const stats = this.getStats();

      stats.gamesPlayed++;

      if (won) {
        stats.gamesWon++;

        const difficulty: Difficulty = state.difficulty;
        const bestTime = stats.bestTimes[difficulty];

        if (bestTime === null || state.elapsedSeconds < bestTime) {
          stats.bestTimes[difficulty] = state.elapsedSeconds;
        }
      }

      stats.totalHintsUsed += state.hintsUsed;

      localStorage.setItem('sudoku_stats', JSON.stringify(stats));

      return stats;
    }

}
