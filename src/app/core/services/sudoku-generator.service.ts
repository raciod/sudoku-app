/**
 * OWNER: Rachid (Person 1 — Sudoku Generator & Solver)
 * Branch: feat/sudoku-generator
 *
 * YOUR RESPONSIBILITIES:
 * 1. Build a backtracking solver that solves a 9x9 grid (0 = empty, 1-9 = filled).
 * 2. Add a unique-solution checker (count solutions up to 2 so generated puzzles have 1 solution).
 * 3. Generate a random valid solved 9x9 grid.
 * 4. Remove cells according to difficulty ('easy' | 'medium' | 'hard') while preserving
 *    a unique solution, and return a clean Cell[][] board with `solution` and `isFixed` set.
 */
import { Injectable } from '@angular/core';
import { Cell, Difficulty } from '../models/sudoku.models';

@Injectable({
  providedIn: 'root',
})
export class SudokuGeneratorService {
  // DONE (Rachid): Implement solveGrid(grid: number[][]): boolean
  // DONE (Rachid): Implement countSolutions(grid: number[][], limit = 2): number
  // DONE (Rachid): Implement generateSolvedGrid(): number[][]
  // DONE (Rachid): Implement generatePuzzle(difficulty: Difficulty): Cell[][]

isValidPlacement(grid: number[][], row: number, col: number, num: number): boolean {
  // valide les inputs
  if (grid.length !== 9 || grid.some((r) => r.length !== 9)) {
    throw new Error('La grille doit être de taille 9x9.');
  }
  if (!Number.isInteger(row) || row < 0 || row > 8) {
    throw new Error(`Index de ligne invalide : ${row} (attendu : entier entre 0 et 8).`);
  }
  if (!Number.isInteger(col) || col < 0 || col > 8) {
    throw new Error(`Index de colonne invalide : ${col} (attendu : entier entre 0 et 8).`);
  }
  if (!Number.isInteger(num) || num < 1 || num > 9) {
    throw new Error(`Valeur invalide : ${num} (attendu : entier entre 1 et 9).`);
  }

  // 2. verifier avec row
  for (let i = 0; i < 9; i++) {
    if (i !== col && grid[row][i] === num) {
      return false;
    }
  }

  // 3. verifier avec col
  for (let j = 0; j < 9; j++) {
    if (j !== row && grid[j][col] === num) {
      return false;
    }
  }

  // 4. verifier avec le grid
  const containerStartRow = Math.floor(row / 3) * 3;
  const containerStartCol = Math.floor(col / 3) * 3;

  for (let i = containerStartRow; i < containerStartRow + 3; i++) {
    for (let j = containerStartCol; j < containerStartCol + 3; j++) {
      if ((i !== row || j !== col) && grid[i][j] === num) {
        return false;
      }
    }
  }

  // 6. si non en retourne true 
  return true;
}


solveGrid(grid: number[][]): boolean {
  // 1. Parcourir la grille pour trouver la première case vide
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      if (grid[i][j] === 0) {
        // 2. Essayer les chiffres de 1 à 9
        for (let k = 1; k <= 9; k++) {
          if (this.isValidPlacement(grid, i, j, k)) {
            grid[i][j] = k;

            // 3. Tenter de résoudre récursivement le reste de la grille
            if (this.solveGrid(grid)) {
              return true;
            }

            // 4. Impasse plus loin -> annuler l'essai (backtracking) et tester le chiffre suivant
            grid[i][j] = 0;
          }
        }

        // Aucun chiffre ne fonctionne dans cette case -> demander à l'appel précédent de revenir en arrière
        return false;
      }
    }
  }

  // 5. Cas de base : aucune case vide restante -> la grille complète est résolue
  return true;
}

countSolutions(grid: number[][], limit: number = 2): number {
  // 1. Valider les entrées de base
  if (grid.length !== 9 || grid.some((r) => r.length !== 9)) {
    throw new Error('La grille doit être de taille 9x9.');
  }
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error(`Limite invalide : ${limit} (attendu : entier >= 1).`);
  }

  // 2. Faire une copie profonde de la grille pour ne jamais modifier l'originale
  const copy = grid.map((row) => [...row]);

  // 3. Initialiser le compteur de solutions
  let count = 0;

  // 4. Fonction récursive interne (fléchée pour conserver le bon "this")
  const backtrack = (): void => {
    // Arrêt rapide si on a déjà atteint la limite demandée
    if (count >= limit) {
      return;
    }

    // Chercher la case vide qui a le moins de chiffres possibles :
    // beaucoup moins d'essais que de prendre toujours la première case vide
    let best: { row: number; col: number; candidates: number[] } | null = null;
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (copy[i][j] !== 0) continue;
        const candidates = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((k) =>
          this.isValidPlacement(copy, i, j, k),
        );
        if (best === null || candidates.length < best.candidates.length) {
          best = { row: i, col: j, candidates };
        }
      }
    }

    // Cas de base : aucune case vide restante -> une solution complète trouvée
    if (best === null) {
      count++;
      return;
    }

    // Essayer chaque chiffre possible (aucun chiffre possible = impasse)
    for (const k of best.candidates) {
      copy[best.row][best.col] = k;
      backtrack();
      copy[best.row][best.col] = 0; // toujours annuler l'essai
      if (count >= limit) return;
    }
  };

  // 5. Lancer la recherche puis retourner le nombre de solutions trouvées
  backtrack();
  return count;
}

  generateSolvedGrid(): number[][] {
    // 1. Créer une grille 9x9 remplie de 0
    const grid: number[][] = [];
    for (let i = 0; i < 9; i++) {
      grid.push([0, 0, 0, 0, 0, 0, 0, 0, 0]);
    }

    // 2. Fonction récursive simple pour remplir la grille aléatoirement
    const fillGrid = (): boolean => {
      for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
          if (grid[i][j] === 0) {
            // Mélanger simplement les chiffres de 1 à 9
            const numbers = this.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);

            for (const num of numbers) {
              if (this.isValidPlacement(grid, i, j, num)) {
                grid[i][j] = num;

                // Remplir le reste de la grille
                if (fillGrid()) {
                  return true;
                }

                // Impasse -> annuler l'essai et passer au chiffre suivant
                grid[i][j] = 0;
              }
            }

            // Aucun chiffre ne marche ici -> revenir en arrière
            return false;
          }
        }
      }

      // Plus aucune case vide -> la grille est complète
      return true;
    };

    fillGrid();
    return grid;
  }

  /** Mélange équitable (Fisher-Yates) : chaque ordre a la même probabilité. */
  private shuffle<T>(items: T[]): T[] {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  /** Compte les indices dans la ligne, la colonne et le bloc 3x3 d'une case. */
  private countClues(grid: number[][], row: number, col: number) {
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    let inRow = 0;
    let inCol = 0;
    let inBox = 0;
    for (let i = 0; i < 9; i++) {
      if (grid[row][i] !== 0) inRow++;
      if (grid[i][col] !== 0) inCol++;
      if (grid[boxRow + Math.floor(i / 3)][boxCol + (i % 3)] !== 0) inBox++;
    }
    return {
      min: Math.min(inRow, inCol, inBox),
      max: Math.max(inRow, inCol, inBox),
      total: inRow + inCol + inBox,
    };
  }

  generatePuzzle(difficulty: Difficulty): Cell[][] {
    // 1. Choisir combien de cases vider selon la difficulté
    // et le minimum d'indices à garder dans chaque ligne, colonne et bloc 3x3
    let cellsToRemove = 0;
    let minPerLine = 0;
    if (difficulty === 'easy') {
      cellsToRemove = 39; // 42 indices restants (81 - 39)
      minPerLine = 4;
    } else if (difficulty === 'medium') {
      cellsToRemove = 49; // 32 indices restants (81 - 49)
      minPerLine = 3;
    } else if (difficulty === 'hard') {
      cellsToRemove = 57; // 24 indices restants (81 - 57)
      minPerLine = 2;
    } else {
      throw new Error(`Difficulté invalide : ${difficulty}`);
    }

    // 2. Générer une grille résolue et faire une copie pour retirer des cases
    const solution = this.generateSolvedGrid();
    const puzzle = solution.map((row) => [...row]);

    // 3. Lister les 81 positions et les mélanger simplement
    const positions: { row: number; col: number }[] = [];
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        positions.push({ row, col });
      }
    }
    this.shuffle(positions);

    // 4. Retirer des cases une par une en gardant une seule solution.
    // On commence toujours par les lignes les plus remplies pour équilibrer la grille.
    let removed = 0;
    while (removed < cellsToRemove && positions.length > 0) {
      let best = 0;
      let bestCounts = this.countClues(puzzle, positions[0].row, positions[0].col);
      for (let i = 1; i < positions.length; i++) {
        const counts = this.countClues(puzzle, positions[i].row, positions[i].col);
        if (
          counts.max > bestCounts.max ||
          (counts.max === bestCounts.max && counts.total > bestCounts.total)
        ) {
          best = i;
          bestCounts = counts;
        }
      }
      const { row, col } = positions.splice(best, 1)[0];

      // Garder cette case si sa ligne, sa colonne ou son bloc est déjà au minimum
      if (bestCounts.min <= minPerLine) {
        continue;
      }

      // Sauvegarder la valeur avant de vider la case
      const backup = puzzle[row][col];
      puzzle[row][col] = 0;

      // Si le puzzle a plus d'une solution, remettre la valeur
      if (this.countSolutions(puzzle, 2) !== 1) {
        puzzle[row][col] = backup;
      } else {
        removed++;
      }
    }

    // 5. Convertir le puzzle et la solution en tableau Cell[][]
    const board: Cell[][] = [];
    for (let row = 0; row < 9; row++) {
      const currentRow: Cell[] = [];
      for (let col = 0; col < 9; col++) {
        const value = puzzle[row][col];
        currentRow.push({
          row: row,
          col: col,
          value: value,
          solution: solution[row][col],
          isFixed: value !== 0,
          isInvalid: false,
          isHinted: false,
        });
      }
      board.push(currentRow);
    }

    return board;
  }
}