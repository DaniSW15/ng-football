import { Routes } from '@angular/router';
import { PLAYERS_PROVIDERS } from '@players/players.providers';

export const PLAYERS_ROUTES: Routes = [
  {
    path: '',
    providers: PLAYERS_PROVIDERS,
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            '@players/presentation/pages/player-list/player-list'
          ).then((m) => m.PlayerList),
      },
      {
        path: ':playerId',
        loadComponent: () =>
          import(
            '@players/presentation/pages/player-detail/player-detail'
          ).then((m) => m.PlayerDetailPage),
      },
    ],
  },
];
