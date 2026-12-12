# Contributing Guide & Team Task Breakdown

Welcome to the **Sudoku Web App** (`sudoku-app`)! This guide is written so that **even if you have never used Git or GitHub before**, you can follow the exact commands step by step, understand how our Angular + TypeScript + Node.js codebase is organized, and complete your assigned task safely without breaking anyone else's work.

---

## 1. Beginner's Step-by-Step Git & GitHub Guide

### Quick Concepts (Plain English)
* **Git** is a tool installed on your computer that saves snapshots of your code changes over time.
* **GitHub** is the website where our shared repository lives online so the whole team can collaborate.
* **`main` branch:** The official, working version of the project. **Nobody edits or commits directly to `main`.**
* **Your Feature Branch:** Your own separate workspace where you write code for your assigned feature safely.
* **Pull Request (PR):** A request on GitHub asking the team/maintainer (**Zakaria**, with **Rachid** as repo owner) to review your branch and merge it into `main`.

### Step A: One-Time Setup on Your Computer (Do This Once)
1. Install **Git** and **Node.js (v18 or higher)**, and make sure you have a **GitHub** account.
2. Open your terminal and configure your Git identity (use the email linked to your GitHub account):
   ```bash
   git config --global user.name "Your Name"
   git config --global user.email "your.email@example.com"
   ```
3. Accept the repository invite sent by **Rachid** on GitHub, copy the repository URL (`https://github.com/<owner>/sudoku-app.git`), and clone it to your computer:
   ```bash
   git clone <REPO_URL>
   cd sudoku-app
   ```
4. Install project packages:
   ```bash
   npm install
   ```

### Step B: Starting Your Task (Create Your Own Branch)
Always start from the newest `main` branch and create your own feature branch:
```bash
git checkout main
git pull origin main
git checkout -b <your-branch-name>
```

Use your exact assigned branch name:
* **Rachid:** `feat/sudoku-generator`
* **Mehdi:** `feat/game-engine`
* **Omar:** `feat/board-ui`
* **Ossam:** `feat/menus-and-stats`
* **Zakaria:** `feat/storage-and-integration`

*(Tip: Run `git branch` anytime to see which branch has the `*` next to it.)*

### Step C: Saving & Uploading Your Progress
Whenever you finish a small piece of work (like a helper method, a component layout, or a bug fix), commit and push it:
```bash
# 1. See which files changed
git status

# 2. Stage all changed files
git add .

# 3. Save a snapshot with a clear message
git commit -m "feat: implement backtracking solver in generator service"

# 4. Push your branch to GitHub (use -u the first time)
git push -u origin <your-branch-name>
```
After the first push, you can simply run `git push` to upload more commits to the same branch.

### Step D: Opening a Pull Request & Handling Merge Conflicts
1. Before opening your PR, pull the latest `main` changes into your branch so you can test with up-to-date code:
   ```bash
   git fetch origin
   git merge origin/main
   ```
2. **If a merge conflict happens:**
   * Git will list files with conflicts. Open each conflicting file in your editor and look for `<<<<<<<`, `=======`, and `>>>>>>>`.
   * Keep the code you want, remove the conflict marker lines, save the file, and run:
     ```bash
     git add .
     git commit -m "chore: resolve merge conflict with main"
     ```
3. Push your branch to GitHub:
   ```bash
   git push
   ```
4. Open the repository on **GitHub.com**, click **"Compare & pull request"**, add:
   * **Summary:** What you implemented in plain words.
   * **How to test:** Exact steps/buttons/methods to verify it works.
   * **UI notes / screenshots:** Helpful if your PR changes screens or layout.
5. Submit the PR and let **Zakaria** know so it can be reviewed, tested, and merged into `main`. If changes are requested, make them on your same branch, commit, and `git push`—the PR updates automatically.

---

## 2. Coding Rules: Classes, Routes, Styling & Shared Models

### Classes & Architecture Style
* **Core Services (`Rachid`, `Mehdi`, `Zakaria`):** Use Angular `@Injectable({ providedIn: 'root' })` service classes in `src/app/core/services/`. Keep game algorithms, state/validation rules, and persistence inside services rather than inside HTML templates.
* **Feature UI Components (`Omar`, `Ossam`):** Use Angular standalone `@Component` classes in `src/app/features/` that inject the services from `src/app/core/services/`.
* **Naming Rules:**
  * Classes & Components: `PascalCase` (`SudokuGeneratorService`, `SudokuEngineService`, `StorageService`, `GameBoardComponent`, `HomeMenuComponent`, `LoadGameComponent`, `StatsDashboardComponent`)
  * Methods & variables: `camelCase` (`generatePuzzle`, `setCellValue`, `elapsedSeconds`)
  * Files: `kebab-case` (`sudoku-generator.service.ts`, `game-board.component.ts`)

### Routes (`src/app/app.routes.ts`)
Keep navigation aligned across these routes:
* `/` $\rightarrow$ Home menu (`HomeMenuComponent`)
* `/game` $\rightarrow$ Active 9x9 Sudoku board (`GameBoardComponent`)
* `/load` $\rightarrow$ Saved games screen (`LoadGameComponent`)
* `/stats` $\rightarrow$ Statistics dashboard (`StatsDashboardComponent`)

### Styling & Visual Rules
* Define shared CSS custom properties (variables) in `src/styles.css` for consistent colors, borders, and spacing across all screens.
* **9x9 Grid Clarity:** Use thicker borders around every 3x3 box and lighter borders between individual cells so subgrids are immediately readable.
* **Cell States:** Visually distinguish fixed starter clues (`isFixed`), player-entered values, invalid/conflicting cells (`isInvalid`), hint-filled cells (`isHinted`), and the currently selected cell/row/column/box.
* **Responsiveness:** Ensure the 9x9 board and controls fit cleanly on desktop screens and smaller viewports without horizontal overflow.

### Shared Data Models (`src/app/core/models/sudoku.models.ts`)
Do not rename or remove fields in `src/app/core/models/sudoku.models.ts` without team agreement and coordination with **Zakaria**:
```typescript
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
```

---

## 3. Team Ownership & Step-by-Step Tasks

### 1. Rachid (Repo Owner & Person 1) — Sudoku Generator & Solver
* **Branch:** `feat/sudoku-generator`
* **Main File:** `src/app/core/services/sudoku-generator.service.ts`
* **What You Do:**
  1. Implement placement validation (`isValidPlacement`) checking row, column, and 3x3 subgrid for values `1–9`.
  2. Implement a recursive backtracking solver (`solveGrid`) on a `9x9` number grid (`0` = empty).
  3. Implement a solution counter (`countSolutions(grid, limit = 2)`) that stops once `2` solutions are found so puzzles with multiple solutions are rejected.
  4. Implement `generateSolvedGrid()` using randomized candidate ordering (`1–9`) so every game starts from a fresh valid board.
  5. Implement `generatePuzzle(difficulty: Difficulty): Cell[][]` that removes cells according to `'easy'`, `'medium'`, or `'hard'` while keeping a **unique solution**, returning a `9x9` `Cell[][]` grid with `solution`, `isFixed`, `value`, `isInvalid: false`, and `isHinted: false`.
* **Done When:** `generatePuzzle('easy' | 'medium' | 'hard')` returns a valid `9x9` `Cell[][]` board with a unique solution and runs quickly without hanging.

### 2. Mehdi (Person 2) — Game Engine, Validation & Hints
* **Branch:** `feat/game-engine`
* **Main File:** `src/app/core/services/sudoku-engine.service.ts`
* **What You Do:**
  1. Hold and expose the active `GameState` (using Angular signals or `BehaviorSubject`) and support `startNewGame(difficulty)` and `loadGame(state)`.
  2. Implement `setCellValue(row, col, value)` so edits are blocked on `isFixed` cells and `value` updates `0–9` on editable cells.
  3. Implement `eraseCell(row, col)` to clear non-fixed cells back to `0` and refresh validation.
  4. Implement `validateBoard(board)` to mark `isInvalid = true` on conflicting cells in the same row, column, or 3x3 box (and update `mistakes` appropriately).
  5. Implement `applyHint()` to pick an unsolved/empty non-fixed cell, set `value = solution`, set `isHinted = true`, clear `isInvalid = false`, increment `hintsUsed`, and check completion.
  6. Mark `isCompleted = true` when all `81` cells are filled with no conflicts / matching the solution.
* **Done When:** Starting a game, entering/erasing numbers, detecting conflicts, using hints, and winning all work cleanly in `SudokuEngineService`.

### 3. Omar (Person 3) — Main Board UI
* **Branch:** `feat/board-ui`
* **Main File:** `src/app/features/game/game-board.component.ts`
* **What You Do:**
  1. Render an interactive `9x9` grid with clear `3x3` box borders and responsive sizing.
  2. Support selecting cells via click and arrow keys, entering `1–9` via keyboard or an on-screen number pad, and erasing via `Backspace`/`Delete` or an Erase button.
  3. Add a Hint button, timer display (`MM:SS`), and status indicators (`difficulty`, `mistakes`, `hintsUsed`).
  4. Apply clear visual styling for selected cells, related row/column/box highlights, `isFixed` clues, player inputs, `isInvalid` red highlights, and `isHinted` highlights.
* **Done When:** A player can play a complete game on `/game` using either keyboard or mouse/touch controls with clear visual feedback.

### 4. Ossam (Person 4) — Menus & Statistics UI
* **Branch:** `feat/menus-and-stats`
* **Main Files:**
  * `src/app/features/home/home-menu.component.ts`
  * `src/app/features/load-game/load-game.component.ts`
  * `src/app/features/stats/stats-dashboard.component.ts`
* **What You Do:**
  1. Build the Home screen (`/home`) with difficulty selection (`'easy' | 'medium' | 'hard'`), a **New Game** button that starts a game and navigates to `/game`, and navigation to `/load` and `/stats`.
  2. Build the Load Saved Game screen (`/load`) to list saved games (difficulty, time, mistakes, date) with **Load** and **Delete** buttons.
  3. Build Pause and Win modals/overlays (Resume, Save/Exit to Home, Restart / Play Again) and wire them cleanly with the active game.
  4. Build the Statistics dashboard (`/stats`) displaying `gamesPlayed`, win rate, `bestTimes` per difficulty, and `totalHintsUsed`.
* **Done When:** Navigation across `/home`, `/game`, `/load`, and `/stats` and Pause/Win dialogs work smoothly with the game engine and storage service.

### 5. Zakaria (Integration Maintainer & Person 5) — Save/Load, Stats Storage & QA
* **Branch:** `feat/storage-and-integration`
* **Main Files:**
  * `src/app/core/services/storage.service.ts`
  * `api/health.ts` (and any `/api` endpoints if cloud storage is added)
  * `*.spec.ts` test files
* **What You Do:**
  1. Implement `saveGame`, `getSavedGames`, and `deleteSavedGame` to serialize and restore `GameState` objects reliably.
  2. Implement `getStats` and `recordGameResult` to persist `PlayerStats` (`gamesPlayed`, `gamesWon`, `bestTimes`, `totalHintsUsed`) across sessions.
  3. Lead Pull Request reviews, conflict resolution, branch integration into `main`, route wiring (`src/app/app.routes.ts`), and automated unit/integration tests.
* **Done When:** Saved games and statistics persist across reloads, unit tests pass, and all team PRs are cleanly integrated and deployed.