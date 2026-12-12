/**
 * OWNER: Ossam (Person 4 — Menus & Statistics UI)
 * Branch: feat/menus-and-stats
 *
 * YOUR RESPONSIBILITIES:
 * 1. Build the Statistics dashboard (`/stats`) displaying:
 *    - Games played & games won (and win rate %)
 *    - Best completion time per difficulty (Easy, Medium, Hard)
 *    - Total hints used
 */
import { Component } from '@angular/core';

@Component({
  selector: 'app-stats-dashboard',
  standalone: true,
  template: `
    <!-- TODO (Ossam): Display games played, win rate, best times by difficulty, and hints used -->
    <section class="stats-screen">
      <h2>Player Statistics (Ossam — TODO)</h2>
    </section>
  `,
  styles: [`
    /* TODO (Ossam): Style statistics cards and summary table */
  `],
})
export class StatsDashboardComponent {
  // TODO (Ossam): Read PlayerStats from StorageService and format metrics
}
