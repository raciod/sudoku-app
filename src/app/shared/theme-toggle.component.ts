/** Switch between light and dark mode. Used on every screen. */
import { Component, inject } from '@angular/core';
import { ThemeService } from '../core/services/theme.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [IconComponent],
  template: `
    <button
      type="button"
      class="switch"
      role="switch"
      aria-label="Dark mode"
      title="Light / dark mode"
      [attr.aria-checked]="themes.theme() === 'dark'"
      (click)="themes.toggle()"
    >
      <span class="knob">
        <app-icon [name]="themes.theme() === 'dark' ? 'moon' : 'sun'" />
      </span>
    </button>
  `,
  styles: [`
    :host {
      display: inline-flex;
    }
    .switch {
      position: relative;
      width: 52px;
      height: 28px;
      padding: 2px;
      border: 1px solid var(--color-line);
      border-radius: 999px;
      background: var(--color-related);
      cursor: pointer;
    }
    /* Invisible border around the switch: a 44px high target for fingers */
    .switch::before {
      position: absolute;
      inset: -9px -4px;
      content: '';
    }
    .knob {
      display: grid;
      place-items: center;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: var(--color-surface);
      color: var(--color-text);
      font-size: 13px;
      box-shadow: var(--shadow);
      transition: transform 0.15s;
    }
    .switch[aria-checked='true'] .knob {
      transform: translateX(24px);
    }
  `],
})
export class ThemeToggleComponent {
  readonly themes = inject(ThemeService);
}
