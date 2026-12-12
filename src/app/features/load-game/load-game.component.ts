/**
 * OWNER: Ossam (Person 4 — Menus & Statistics UI)
 * Branch: feat/menus-and-stats
 *
 * YOUR RESPONSIBILITIES:
 * 1. Build the Load Saved Game screen (`/load`) showing saved games (difficulty,
 *    elapsed time, mistakes, updated timestamp).
 * 2. Let the player load a saved game into the active board or delete a saved slot.
 */
import { Component } from '@angular/core';

@Component({
  selector: 'app-load-game',
  standalone: true,
  template: `
    <!-- TODO (Ossam): List saved games with Load and Delete actions -->
    <section class="load-screen">
      <h2>Load Saved Game (Ossam — TODO)</h2>
    </section>
  `,
  styles: [`
    /* TODO (Ossam): Style saved game cards/list */
  `],
})
export class LoadGameComponent {
  // TODO (Ossam): Connect to StorageService to list, load, and delete saved games
}
