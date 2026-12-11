import { Routes } from '@angular/router';
import { permissionGuard } from '@core';

export const routes: Routes = [
  {
    path: 'teams',
    loadChildren: () => import('@teams/teams.routes').then((m) => m.TEAMS_ROUTES),
  },
  {
    path: 'competitions',
    loadChildren: () =>
      import('@competitions/competitions.routes').then((m) => m.COMPETITIONS_ROUTES),
  },
  {
    path: 'seasons',
    loadChildren: () => import('@seasons/seasons.routes').then((m) => m.SEASONS_ROUTES),
  },
  {
    path: 'players',
    loadChildren: () => import('@players/players.routes').then((m) => m.PLAYERS_ROUTES),
  },
  {
    path: 'rosters',
    loadChildren: () => import('@rosters/rosters.routes').then((m) => m.ROSTERS_ROUTES),
  },
  {
    path: 'matches',
    loadChildren: () => import('@matches/matches.routes').then((m) => m.MATCHES_ROUTES),
  },
  {
    path: 'statistics',
    loadChildren: () => import('@statistics/statistics.routes').then((m) => m.STATISTICS_ROUTES),
  },
  {
    path: 'agents',
    canActivate: [permissionGuard('agents:read')],
    loadChildren: () => import('@agents/agents.routes').then((m) => m.AGENTS_ROUTES),
  },
  {
    path: 'scouting',
    canActivate: [permissionGuard('analytics:read')],
    loadChildren: () => import('@scouting/scouting.routes').then((m) => m.SCOUTING_ROUTES),
  },
  {
    path: 'ingestion',
    canActivate: [permissionGuard('ingestion:run')],
    loadChildren: () => import('@ingestion/ingestion.routes').then((m) => m.INGESTION_ROUTES),
  },
  {
    path: 'reports',
    canActivate: [permissionGuard('reports:read')],
    loadChildren: () => import('@reports/reports.routes').then((m) => m.REPORTS_ROUTES),
  },
  {
    path: 'auth',
    loadChildren: () => import('@auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  { path: '', redirectTo: 'teams', pathMatch: 'full' },
];
