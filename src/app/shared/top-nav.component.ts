/** Top bar of the Home, Saved Games and Statistics screens. */
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IconComponent } from './icon.component';
import { ThemeToggleComponent } from './theme-toggle.component';

@Component({
  selector: 'app-top-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent, ThemeToggleComponent],
  template: `
    <header class="bar">
      <a routerLink="/" class="logo"><app-icon name="grid" /> SUDOKU</a>
      <nav aria-label="Main navigation">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
          <app-icon name="play" /> Play
        </a>
        <a routerLink="/load" routerLinkActive="active"><app-icon name="saved" /> Saved Games</a>
        <a routerLink="/stats" routerLinkActive="active"><app-icon name="chart" /> Statistics</a>
      </nav>
      <app-theme-toggle />
    </header>
  `,
  styles: [`
    .bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      column-gap: 16px;
      padding: 14px max(16px, calc((100% - 900px) / 2));
    }
    a {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--text-muted);
      font-size: 0.9rem;
      font-weight: 800;
      white-space: nowrap;
      text-decoration: none;
    }
    .logo {
      color: var(--color-text);
      font-size: 1rem;
      font-weight: 900;
    }
    .logo app-icon {
      color: var(--color-link);
    }
    nav {
      display: flex;
      gap: 6px;
    }
    nav a {
      padding: 8px 14px;
      border-radius: 999px;
    }
    nav a:hover {
      color: var(--color-text);
    }
    nav a.active {
      background: var(--color-primary);
      color: var(--color-on-primary);
    }
    /* Phone: logo and switch first, tabs on their own row */
    @media (max-width: 600px) {
      .bar {
        row-gap: 8px;
        padding-top: 10px;
        padding-bottom: 8px;
      }
      nav a {
        padding: 8px 10px;
      }
      nav {
        order: 1;
        width: 100%;
        justify-content: space-between;
      }
    }
    /* Very narrow phones: no icons in the tabs */
    @media (max-width: 350px) {
      nav app-icon {
        display: none;
      }
    }
  `],
})
export class TopNavComponent {}
