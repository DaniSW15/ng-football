import { Routes } from '@angular/router';
import { REPORTS_PROVIDERS } from '@reports/reports.providers';

export const REPORTS_ROUTES: Routes = [
  {
    path: '',
    providers: REPORTS_PROVIDERS,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@reports/presentation/pages/reports-page/reports-page').then(
            (m) => m.ReportsPage,
          ),
      },
    ],
  },
];
