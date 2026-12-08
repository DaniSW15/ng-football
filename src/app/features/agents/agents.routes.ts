import { Routes } from '@angular/router';
import { AGENTS_PROVIDERS } from '@agents/agents.providers';

export const AGENTS_ROUTES: Routes = [
  {
    path: '',
    providers: AGENTS_PROVIDERS,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@agents/presentation/pages/agents-page/agents-page').then((m) => m.AgentsPage),
      },
    ],
  },
];
