/** Small line icons, drawn with SVG. Usage: <app-icon name="pause" /> */
import { Component, input } from '@angular/core';

const PATHS = {
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  play: 'M7 4l13 8-13 8z',
  saved: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4',
  chart: 'M6 20v-6M12 20V10M18 20V4',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  clock: 'M12 9v4l3 2M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16M10 2h4',
  pause: 'M8 5v14M16 5v14',
  save: 'M5 4h11l4 4v12H5zM9 4v5h6V4M9 20v-6h7v6',
  restart: 'M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5',
  erase: 'M9 6h11v12H9l-6-6zM12 10l4 4M16 10l-4 4',
  hint: 'M9 17h6M10 21h4M9 17c0-2-3-3.5-3-7.5a6 6 0 0 1 12 0c0 4-3 5.5-3 7.5',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
  moon: 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z',
};

export type IconName = keyof typeof PATHS;

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path [attr.d]="paths[name()]" [class.filled]="name() === 'play'" />
    </svg>
  `,
  styles: [`
    :host {
      display: inline-flex;
    }
    svg {
      width: 1.1em;
      height: 1.1em;
    }
    path {
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    path.filled {
      fill: currentColor;
    }
  `],
})
export class IconComponent {
  readonly name = input.required<IconName>();
  protected readonly paths = PATHS;
}
