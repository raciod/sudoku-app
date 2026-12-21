import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { StorageService } from '../../core/services/storage.service';
import { SudokuEngineService } from '../../core/services/sudoku-engine.service';
import { GameBoardComponent } from './game-board.component';

describe('GameBoardComponent', () => {
  let fixture: ComponentFixture<GameBoardComponent>;
  let engine: SudokuEngineService;
  let storage: StorageService;

  const press = (key: string, options: KeyboardEventInit = {}) =>
    document.dispatchEvent(new KeyboardEvent('keydown', { key, ...options }));
  const emptyCell = () => engine.state()!.board.flat().find((c) => c.value === 0)!;
  const valueAt = (row: number, col: number) => engine.state()!.board[row][col].value;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    engine = TestBed.inject(SudokuEngineService);
    storage = TestBed.inject(StorageService);
    fixture = TestBed.createComponent(GameBoardComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('keeps the game chosen on the Home screen', () => {
    engine.startNewGame('medium');
    const id = engine.state()!.id;
    TestBed.createComponent(GameBoardComponent).componentInstance.ngOnInit();
    expect(engine.state()!.id).toBe(id);
  });

  it('moves with the arrows and stops at the edges', () => {
    press('ArrowDown');
    press('ArrowRight');
    press('ArrowUp');
    expect(fixture.componentInstance.selected()).toEqual({ row: 0, col: 1 });
  });

  it('enters and erases with the keyboard, ignoring shortcuts and pauses', () => {
    const { row, col, solution } = emptyCell();
    fixture.componentInstance.selectCell(row, col);
    press(String(solution), { ctrlKey: true });
    fixture.componentInstance.pause();
    press(String(solution));
    expect(valueAt(row, col)).toBe(0);

    fixture.componentInstance.resume();
    press(String(solution));
    expect(valueAt(row, col)).toBe(solution);
    press('Backspace');
    expect(valueAt(row, col)).toBe(0);

    press('&', { code: `Digit${solution}` }); // AZERTY number row
    expect(valueAt(row, col)).toBe(solution);
  });

  it('runs the timer, except while paused', () => {
    vi.useFakeTimers();
    const board = TestBed.createComponent(GameBoardComponent);
    board.detectChanges();
    const start = engine.state()!.elapsedSeconds;
    vi.advanceTimersByTime(3000);
    board.componentInstance.pause();
    vi.advanceTimersByTime(5000);
    expect(engine.state()!.elapsedSeconds - start).toBe(3);
    board.destroy();
  });

  it('records a win once and removes the finished save', () => {
    storage.saveGame(engine.state()!);
    for (const c of engine.state()!.board.flat().filter((c) => c.value === 0)) {
      fixture.componentInstance.selectCell(c.row, c.col);
      fixture.componentInstance.enterNumber(c.solution);
    }
    fixture.componentInstance.enterNumber(1); // ignored after the win
    fixture.detectChanges();
    expect(storage.getStats()).toMatchObject({ gamesPlayed: 1, gamesWon: 1 });
    expect(storage.getSavedGames()).toEqual([]);
    expect(fixture.nativeElement.querySelector('app-win-overlay')).not.toBeNull();
  });

  it('shows Game Over at 3 mistakes and records one loss', () => {
    storage.saveGame(engine.state()!);
    const ask = vi.spyOn(window, 'confirm');
    for (const c of engine.state()!.board.flat().filter((x) => x.value === 0).slice(0, 4)) {
      fixture.componentInstance.selectCell(c.row, c.col);
      press(String((c.solution % 9) + 1));
    }
    fixture.detectChanges();
    expect(engine.state()!.mistakes).toBe(3);
    expect(storage.getStats()).toMatchObject({ gamesPlayed: 1, gamesWon: 0 });
    expect(storage.getSavedGames()).toEqual([]);

    fixture.nativeElement.querySelector('app-game-over-overlay .primary').click(); // Try Again
    fixture.detectChanges();
    expect(engine.state()!.mistakes).toBe(0);
    expect(ask).not.toHaveBeenCalled();
    expect(storage.getStats().gamesPlayed).toBe(1); // not counted twice
    expect(fixture.nativeElement.querySelector('app-game-over-overlay')).toBeNull();
  });

  it('switches a number off once it is placed 9 times', () => {
    const buttonFor = (n: number): HTMLButtonElement =>
      fixture.nativeElement.querySelectorAll('.controls .control')[n - 1];
    const n = emptyCell().solution;
    expect(buttonFor(n).disabled).toBe(false);
    for (const c of engine.state()!.board.flat().filter((x) => x.value === 0 && x.solution === n)) {
      engine.setCellValue(c.row, c.col, n);
    }
    fixture.detectChanges();
    expect(buttonFor(n).disabled).toBe(true);
  });

  it('switches the Hint button off after 3 hints', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.hint');
    for (let i = 0; i < 3; i++) {
      expect(button.disabled).toBe(false);
      button.click();
      fixture.detectChanges();
    }
    expect(button.disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('3 / 3');
  });

  it('counts a restart as a loss only when confirmed and there was progress', () => {
    fixture.componentInstance.restart();
    expect(storage.getStats().gamesPlayed).toBe(0);

    fixture.componentInstance.hint();
    const ask = vi.spyOn(window, 'confirm').mockReturnValue(false);
    fixture.componentInstance.restart();
    expect(engine.state()!.hintsUsed).toBe(1);

    ask.mockReturnValue(true);
    fixture.componentInstance.restart();
    expect(engine.state()!.hintsUsed).toBe(0);
    expect(storage.getStats()).toMatchObject({ gamesPlayed: 1, gamesWon: 0 });
  });
});
