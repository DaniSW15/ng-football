import { Routes } from '@angular/router';
import { INGESTION_PROVIDERS } from '@ingestion/ingestion.providers';

export const INGESTION_ROUTES: Routes = [
  {
    path: '',
    providers: INGESTION_PROVIDERS,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@ingestion/presentation/pages/ingestion-page/ingestion-page').then(
            (m) => m.IngestionPage,
          ),
      },
    ],
  },
];
