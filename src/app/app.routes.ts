import { Routes } from '@angular/router';
import { HomeMenuComponent } from './features/home/home-menu.component';
import { GameBoardComponent } from './features/game/game-board.component';
import { LoadGameComponent } from './features/load-game/load-game.component';
import { StatsDashboardComponent } from './features/stats/stats-dashboard.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeMenuComponent
  },
  {
    path: 'game',
    component: GameBoardComponent
  },
  {
    path: 'load',
    component: LoadGameComponent
  },
  {
    path: 'stats',
    component: StatsDashboardComponent
  },
  {
    path: '**',
    redirectTo: ''
  }
];
