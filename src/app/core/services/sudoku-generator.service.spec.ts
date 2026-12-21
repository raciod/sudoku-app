import { TestBed } from '@angular/core/testing';
import { SudokuGeneratorService } from './sudoku-generator.service';

describe('SudokuGeneratorService', () => {
  // clues: fewest and most on the board; perLine: fewest in any row, column or 3x3 box
  it.each([
    { level: 'easy', clues: [42, 42], perLine: 4 },
    { level: 'medium', clues: [32, 33], perLine: 3 },
    { level: 'hard', clues: [24, 30], perLine: 2 },
  ] as const)('makes balanced $level puzzles with one solution', ({ level, clues, perLine }) => {
    const generator = TestBed.inject(SudokuGeneratorService);
    for (let game = 0; game < 5; game++) {
      const cells = generator.generatePuzzle(level).flat();
      const given = cells.filter((c) => c.isFixed);
      expect(given.length).toBeGreaterThanOrEqual(clues[0]);
      expect(given.length).toBeLessThanOrEqual(clues[1]);

      for (let i = 0; i < 9; i++) {
        const box = given.filter((c) => Math.floor(c.row / 3) * 3 + Math.floor(c.col / 3) === i);
        for (const line of [given.filter((c) => c.row === i), given.filter((c) => c.col === i), box]) {
          expect(line.length).toBeGreaterThanOrEqual(perLine);
          expect(line.length).toBeLessThanOrEqual(6); // never a full or nearly full line
        }
      }

      const grid = Array.from({ length: 9 }, (_, row) => cells.slice(row * 9, row * 9 + 9).map((c) => c.value));
      expect(generator.countSolutions(grid)).toBe(1);
    }
  });
});
