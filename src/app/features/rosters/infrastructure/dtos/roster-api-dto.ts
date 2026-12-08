/**
 * Contrato exacto del backend FastAPI (/api/v1/rosters y /teams/{team_id}/roster).
 * Create y Close usan extra="forbid".
 */
export interface RosterResponseDto {
  id: string;
  player_id: string;
  team_id: string;
  season_id: string;
  start_date: string;
  end_date: string | null;
  shirt_number: number | null;
  created_at: string;
}

export interface CreateRosterRequestDto {
  player_id: string;
  team_id: string;
  season_id: string;
  start_date: string;
  end_date?: string | null;
  shirt_number?: number | null;
}

export interface UpdateRosterRequestDto {
  end_date: string;
}
