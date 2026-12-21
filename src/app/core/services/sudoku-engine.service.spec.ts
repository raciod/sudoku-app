import { TestBed } from '@angular/core/testing';
import { MAX_HINTS, MAX_MISTAKES, SudokuEngineService } from './sudoku-engine.service';
import { SudokuGeneratorService } from './sudoku-generator.service';

describe('SudokuEngineService', () => {
  let engine: SudokuEngineService;
  const cells = () => engine.state()!.board.flat();
  const firstEmpty = () => cells().find((c) => c.value === 0)!;

  beforeEach(() => {
    engine = TestBed.inject(SudokuEngineService);
    engine.startNewGame('easy');
  });

  it.each(['easy', 'medium', 'hard'] as const)('starts a %s puzzle with one solution', (level) => {
    engine.startNewGame(level);
    const grid = engine.state()!.board.map((row) => row.map((c) => c.value));
    expect(TestBed.inject(SudokuGeneratorService).countSolutions(grid)).toBe(1);
    expect(engine.state()!.difficulty).toBe(level);
  });

  it('never changes a fixed clue', () => {
    const clue = cells().find((c) => c.isFixed)!;
    engine.setCellValue(clue.row, clue.col, (clue.value % 9) + 1);
    engine.eraseCell(clue.row, clue.col);
    expect(engine.state()!.board[clue.row][clue.col].value).toBe(clue.value);
    expect(engine.state()!.mistakes).toBe(0);
  });

  it('marks a duplicate as wrong, counts one mistake, and clears it on erase', () => {
    const { row, col } = firstEmpty();
    const duplicate = cells().find((c) => c.value !== 0 && (c.row === row || c.col === col))!;
    engine.setCellValue(row, col, duplicate.value);
    expect(engine.state()!.board[row][col].isInvalid).toBe(true);
    expect(engine.state()!.board[duplicate.row][duplicate.col].isInvalid).toBe(false); // the clue is right
    expect(engine.state()!.mistakes).toBe(1);

    engine.setCellValue(row, col, duplicate.value); // same number again: not a new mistake
    expect(engine.state()!.mistakes).toBe(1);

    engine.eraseCell(row, col);
    expect(cells().some((c) => c.isInvalid)).toBe(false);
  });

  it('accepts only one answer in every empty cell', () => {
    for (const { row, col, solution } of cells().filter((c) => c.value === 0)) {
      for (let value = 1; value <= 9; value++) {
        engine.setCellValue(row, col, value);
        expect(engine.state()!.board[row][col].isInvalid).toBe(value !== solution);
        engine.restartGame(); // stay under the mistake limit
      }
    }
  });

  it('ends the game at 3 mistakes: no moves, hints or timer until a restart', () => {
    const [a, b, c, d] = cells().filter((x) => x.value === 0);
    const wrong = (x: typeof a) => engine.setCellValue(x.row, x.col, (x.solution % 9) + 1);
    wrong(a);
    wrong(b);
    expect(engine.isGameOver()).toBe(false);
    wrong(c);
    expect(MAX_MISTAKES).toBe(3);
    expect(engine.isGameOver()).toBe(true);

    const lost = engine.state();
    engine.setCellValue(d.row, d.col, d.solution);
    engine.eraseCell(a.row, a.col);
    engine.applyHint();
    engine.tick();
    expect(engine.state()).toBe(lost); // nothing changed

    engine.restartGame();
    expect(engine.isGameOver()).toBe(false);
  });

  it('gives 3 correct hints per game, then no more', () => {
    for (let i = 0; i < 5; i++) engine.applyHint();
    const hinted = cells().filter((c) => c.isHinted);
    expect(MAX_HINTS).toBe(3);
    expect(hinted.length).toBe(3);
    expect(hinted.every((c) => c.value === c.solution)).toBe(true);
    expect(engine.state()!.hintsUsed).toBe(3);
  });

  it('is won when every cell is correct, then the timer stops', () => {
    for (const c of cells().filter((c) => c.value === 0)) {
      expect(engine.state()!.isCompleted).toBe(false);
      engine.setCellValue(c.row, c.col, c.solution);
    }
    expect(engine.state()!.isCompleted).toBe(true);
    engine.tick();
    expect(engine.state()!.elapsedSeconds).toBe(0);
  });

  it('restarts the same puzzle from the beginning', () => {
    const before = cells().map((c) => c.value);
    engine.applyHint();
    engine.tick();
    engine.restartGame();
    expect(cells().map((c) => c.value)).toEqual(before);
    expect(engine.state()).toMatchObject({ elapsedSeconds: 0, hintsUsed: 0, mistakes: 0 });
  });
});
