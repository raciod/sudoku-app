/**
 * OWNER: Omar (Person 3 — Main Board UI)
 * Branch: feat/board-ui
 *
 * YOUR RESPONSIBILITIES:
 * 1. Render an interactive 9x9 Sudoku grid with clear 3x3 subgrid borders.
 * 2. Support selecting a cell (click and/or arrow keys) and entering numbers 1-9 via
 *    keyboard or on-screen number pad.
 * 3. Add Erase and Hint buttons, plus a live timer display (and mistakes/hints counter).
 * 4. Style visual states clearly:
 *    - Starter clues (`isFixed`) vs player-entered numbers
 *    - Selected cell & row/column/box highlights
 *    - Invalid moves (`isInvalid`) in red
 *    - Hint cells (`isHinted`) with a distinct highlight
 * 5. Keep game rules inside SudokuEngineService — this component handles UI & user input.
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import { MockGameService } from './mock-game.service';

@Component({
  selector: 'app-game-board',
  standalone: true,
  template: `
    <section class="game-screen">
      @if (game(); as g) {
        <div class="board">
          @for (row of g.board; track $index) {
            @for (cell of row; track cell.col) {
              <button
                class="cell"
                [class.fixed]="cell.isFixed"
                [class.box-right]="cell.col === 2 || cell.col === 5"
                [class.box-bottom]="cell.row === 2 || cell.row === 5"
                [class.selected]="isSelected(cell.row, cell.col)"
                [class.related]="isRelated(cell.row, cell.col)"
                (click)="selectCell(cell.row, cell.col)"
              >
                {{ cell.value !== 0 ? cell.value : '' }}
              </button>
            }
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .game-screen {
      display: flex;
      justify-content: center;
      padding: 24px;
    }
    .board {
      display: grid;
      grid-template-columns: repeat(9, 48px);
      border: 2px solid var(--color-line-strong);
      background: var(--color-surface);
    }
    .cell {
      width: 48px;
      height: 48px;
      border: none;
      border-right: 1px solid var(--color-line);
      border-bottom: 1px solid var(--color-line);
      background: var(--color-surface);
      font-size: 22px;
      color: var(--color-user);
      cursor: pointer;
    }
    .cell.fixed {
      color: var(--color-text);
      font-weight: 700;
    }
    .cell.box-right {
      border-right: 2px solid var(--color-line-strong);
    }
    .cell.box-bottom {
      border-bottom: 2px solid var(--color-line-strong);
    }
          .cell.related {
      background: var(--color-related);
    }
    .cell.selected {
      background: var(--color-selected);
      outline: 2px solid var(--color-primary);
      outline-offset: -2px;
    }
  `],
})
export class GameBoardComponent implements OnInit {
  private readonly engine = inject(MockGameService);
  readonly game = this.engine.state;
    readonly selected = signal<{ row: number; col: number } | null>(null);

  ngOnInit(): void {
    this.engine.startNewGame('easy');
  }
  
  selectCell(row: number, col: number): void {
    this.selected.set({ row, col });
  }

  isSelected(row: number, col: number): boolean {
    const sel = this.selected();
    return sel !== null && sel.row === row && sel.col === col;
  }

  isRelated(row: number, col: number): boolean {
    const sel = this.selected();
    if (sel === null) return false;
    const sameBox =
      Math.floor(sel.row / 3) === Math.floor(row / 3) &&
      Math.floor(sel.col / 3) === Math.floor(col / 3);
    return sel.row === row || sel.col === col || sameBox;
  }
}