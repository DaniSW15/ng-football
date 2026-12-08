import { Routes } from '@angular/router';
import { MATCHES_PROVIDERS } from '@matches/matches.providers';

export const MATCHES_ROUTES: Routes = [
  {
    path: '',
    providers: MATCHES_PROVIDERS,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@matches/presentation/pages/match-list/match-list').then(
            (m) => m.MatchList
          ),
      },
      {
        path: ':matchId',
        loadComponent: () =>
          import('@matches/presentation/pages/match-detail/match-detail').then(
            (m) => m.MatchDetailPage
          ),
      },
    ],
  },
];
