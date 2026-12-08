import { Routes } from '@angular/router';
import { ROSTERS_PROVIDERS } from '@rosters/rosters.providers';

export const ROSTERS_ROUTES: Routes = [
  {
    path: '',
    providers: ROSTERS_PROVIDERS,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@rosters/presentation/pages/roster-list/roster-list').then(
            (m) => m.RosterList
          ),
      },
    ],
  },
];
