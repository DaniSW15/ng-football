import { Routes } from '@angular/router';
import { STATISTICS_PROVIDERS } from '@statistics/statistics.providers';

export const STATISTICS_ROUTES: Routes = [
  {
    path: '',
    providers: STATISTICS_PROVIDERS,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@statistics/presentation/pages/statistics-page/statistics-page').then(
            (m) => m.StatisticsPage,
          ),
      },
    ],
  },
];
