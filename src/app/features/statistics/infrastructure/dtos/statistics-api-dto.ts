/** DTO de fila de clasificación (GET /api/v1/seasons/{season_id}/standings) */
export interface StandingRowResponseDto {
  readonly position: number;
  readonly team_id: string;
  readonly played: number;
  readonly won: number;
  readonly drawn: number;
  readonly lost: number;
  readonly goals_for: number;
  readonly goals_against: number;
  readonly goal_difference: number;
  readonly points: number;
}

/** DTO de estadísticas de equipo (GET /api/v1/teams/{team_id}/statistics) */
export interface TeamSeasonStatsResponseDto {
  readonly team_id: string;
  readonly season_id: string;
  readonly matches_played: number;
  readonly wins: number;
  readonly draws: number;
  readonly losses: number;
  readonly goals_scored: number;
  readonly goals_conceded: number;
  readonly goal_difference: number;
  readonly points: number;
  readonly clean_sheets: number;
  readonly win_rate_percentage: number;
  readonly average_goals_scored: number;
  readonly average_goals_conceded: number;
}
