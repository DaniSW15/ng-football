export type MatchStatus =
  | 'scheduled'
  | 'live'
  | 'finished'
  | 'postponed'
  | 'cancelled'
  | 'suspended';

export const MATCH_STATUSES: readonly MatchStatus[] = [
  'scheduled',
  'live',
  'finished',
  'postponed',
  'cancelled',
  'suspended',
] as const;

/** Marcador de un partido */
export interface MatchScore {
  readonly home: number;
  readonly away: number;
}

/** Entidad de dominio pura para Partido */
export interface Match {
  readonly id: string;
  readonly seasonId: string;
  readonly homeTeamId: string;
  readonly awayTeamId: string;
  readonly kickoffAt: string;
  readonly status: MatchStatus;
  readonly matchday: number | null;
  readonly score: MatchScore | null;
  readonly version: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** Payload para programar partido (POST /api/v1/matches) */
export interface ScheduleMatchPayload {
  readonly seasonId: string;
  readonly homeTeamId: string;
  readonly awayTeamId: string;
  readonly kickoffAt: string;
  readonly matchday?: number | null;
}

/** Payload para reprogramar partido (PATCH /api/v1/matches/{id}/schedule) */
export interface RescheduleMatchPayload {
  readonly kickoffAt: string;
  readonly matchday?: number | null;
}

/** Payload para actualizar marcador (PATCH /api/v1/matches/{id}/score) */
export interface UpdateMatchScorePayload {
  readonly homeScore: number;
  readonly awayScore: number;
}

/** Payload para finalizar partido (POST /api/v1/matches/{id}/finish) */
export interface FinishMatchPayload {
  readonly homeScore?: number | null;
  readonly awayScore?: number | null;
}

/** Filtros para listar partidos (GET /api/v1/matches) */
export interface ListMatchesFilters {
  readonly seasonId: string;
  readonly status?: MatchStatus | null;
  readonly matchday?: number | null;
}

/** Modelo Signal Forms para programar partido */
export interface ScheduleMatchFormModel {
  readonly homeTeamId: string;
  readonly awayTeamId: string;
  readonly kickoffAt: string;
  readonly matchday: string;
}

/** Modelo Signal Forms para reprogramar partido */
export interface RescheduleMatchFormModel {
  readonly kickoffAt: string;
  readonly matchday: string;
}

/** Modelo Signal Forms para actualizar marcador */
export interface UpdateScoreFormModel {
  readonly homeScore: string;
  readonly awayScore: string;
}

/** Modelo Signal Forms para finalizar partido */
export interface FinishMatchFormModel {
  readonly homeScore: string;
  readonly awayScore: string;
}
