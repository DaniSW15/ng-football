export type MatchStatusDto =
  | 'scheduled'
  | 'live'
  | 'finished'
  | 'postponed'
  | 'cancelled'
  | 'suspended';

export interface ScoreResponseDto {
  home: number;
  away: number;
}

/**
 * Contrato exacto del backend FastAPI (/api/v1/matches).
 * Todos los Request DTOs usan extra="forbid".
 */
export interface MatchResponseDto {
  id: string;
  season_id: string;
  home_team_id: string;
  away_team_id: string;
  kickoff_at: string;
  status: MatchStatusDto;
  matchday: number | null;
  score: ScoreResponseDto | null;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface ScheduleMatchRequestDto {
  season_id: string;
  home_team_id: string;
  away_team_id: string;
  kickoff_at: string;
  matchday: number | null;
}

export interface RescheduleMatchRequestDto {
  kickoff_at: string;
  matchday: number | null;
}

export interface UpdateScoreRequestDto {
  home_score: number;
  away_score: number;
}

export interface FinishMatchRequestDto {
  home_score: number | null;
  away_score: number | null;
}
