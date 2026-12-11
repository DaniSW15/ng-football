import { Routes } from '@angular/router';
import { SCOUTING_PROVIDERS } from '@scouting/scouting.providers';

export const SCOUTING_ROUTES: Routes = [
  {
    path: '',
    providers: SCOUTING_PROVIDERS,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@scouting/presentation/pages/scouting-list/scouting-list').then(
            (m) => m.ScoutingListPage,
          ),
      },
      {
        path: ':reportId',
        loadComponent: () =>
          import('@scouting/presentation/pages/scouting-detail/scouting-detail').then(
            (m) => m.ScoutingDetailPage,
          ),
      },
    ],
  },
];
