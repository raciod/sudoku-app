import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  afterEach(() => localStorage.clear());

  it('switches the theme and remembers the choice', () => {
    localStorage.setItem('sudoku_theme', 'light');
    TestBed.inject(ThemeService).toggle();
    expect(document.documentElement.dataset['theme']).toBe('dark');

    TestBed.resetTestingModule(); // same as reopening the app
    expect(TestBed.inject(ThemeService).theme()).toBe('dark');
  });
});
