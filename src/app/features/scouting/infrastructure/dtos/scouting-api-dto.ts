/** DTO petición POST /api/v1/scouting/reports (extra="forbid") */
export interface CreateScoutingReportRequestDto {
  readonly title: string;
  readonly content: string;
  readonly player_id: string | null;
  readonly match_id: string | null;
  readonly author: string;
  readonly summary: string | null;
  readonly tags: readonly string[];
}

/** DTO respuesta ScoutingReportResponse */
export interface ScoutingReportResponseDto {
  readonly id: string;
  readonly title: string;
  readonly content: string;
  readonly player_id: string | null;
  readonly match_id: string | null;
  readonly author: string;
  readonly summary: string | null;
  readonly tags: readonly string[];
  readonly created_at: string;
}

/** DTO petición POST /api/v1/scouting/reports/search (extra="forbid") */
export interface SearchScoutingReportsRequestDto {
  readonly query: string;
  readonly top_k: number;
  readonly player_id: string | null;
}

/** DTO respuesta ScoredScoutingReportResponse */
export interface ScoredScoutingReportResponseDto {
  readonly report: ScoutingReportResponseDto;
  readonly score: number;
}
