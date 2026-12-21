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
      padding: 0 max(16px, calc((100% - 900px) / 2));
      border-bottom: 1px solid var(--color-line);
      background: var(--color-surface);
    }
    a {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--text-muted);
      font-size: 0.9rem;
      font-weight: 500;
      text-decoration: none;
    }
    .logo {
      color: var(--color-text);
      font-size: 1rem;
      font-weight: 700;
    }
    nav {
      display: flex;
      gap: 20px;
    }
    nav a {
      padding: 16px 2px 14px;
      border-bottom: 2px solid transparent;
    }
    nav a:hover {
      color: var(--color-text);
    }
    nav a.active {
      border-color: var(--color-primary);
      color: var(--color-link);
    }
    /* Phone: logo and switch first, tabs on their own row */
    @media (max-width: 600px) {
      .bar {
        padding-top: 12px;
      }
      nav {
        order: 1;
        width: 100%;
        justify-content: space-between;
      }
    }
  `],
})
export class TopNavComponent {}
