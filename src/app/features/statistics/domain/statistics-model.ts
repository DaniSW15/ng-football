/** Fila de clasificación por temporada (GET /seasons/{season_id}/standings) */
export interface StandingRow {
  readonly position: number;
  readonly teamId: string;
  readonly played: number;
  readonly won: number;
  readonly drawn: number;
  readonly lost: number;
  readonly goalsFor: number;
  readonly goalsAgainst: number;
  readonly goalDifference: number;
  readonly points: number;
}

/** Métricas acumuladas de un equipo en una temporada (GET /teams/{team_id}/statistics) */
export interface TeamSeasonStats {
  readonly teamId: string;
  readonly seasonId: string;
  readonly matchesPlayed: number;
  readonly wins: number;
  readonly draws: number;
  readonly losses: number;
  readonly goalsScored: number;
  readonly goalsConceded: number;
  readonly goalDifference: number;
  readonly points: number;
  readonly cleanSheets: number;
  readonly winRatePercentage: number;
  readonly averageGoalsScored: number;
  readonly averageGoalsConceded: number;
}

/** Parámetros para consultar estadísticas de equipo por temporada */
export interface TeamStatisticsQuery {
  readonly teamId: string;
  readonly seasonId: string;
}
