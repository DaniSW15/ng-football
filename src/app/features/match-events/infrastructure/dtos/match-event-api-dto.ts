export type EventTypeDto =
  | 'goal'
  | 'penalty_goal'
  | 'own_goal'
  | 'yellow_card'
  | 'red_card'
  | 'substitution'
  | 'var_decision';

/** DTO de petición para POST /api/v1/matches/{match_id}/events (extra="forbid") */
export interface RecordMatchEventRequestDto {
  readonly event_type: EventTypeDto;
  readonly minute: number;
  readonly extra_minute: number;
  readonly team_id: string | null;
  readonly player_id: string | null;
  readonly related_player_id: string | null;
  readonly detail: Record<string, unknown> | null;
}

/** DTO de respuesta MatchEventResponse */
export interface MatchEventResponseDto {
  readonly id: string;
  readonly match_id: string;
  readonly event_type: EventTypeDto;
  readonly minute: number;
  readonly extra_minute: number;
  readonly team_id: string | null;
  readonly player_id: string | null;
  readonly related_player_id: string | null;
  readonly detail: Record<string, unknown> | null;
  readonly created_at: string;
}

export type LiveSocketMessageDto =
  | {
      readonly event: 'connected';
      readonly match_id: string;
      readonly message: string;
    }
  | {
      readonly event: 'match_started';
      readonly match_id: string;
      readonly status: string;
    }
  | {
      readonly event: 'match_score_updated';
      readonly match_id: string;
      readonly home_score: number;
      readonly away_score: number;
    }
  | {
      readonly event: 'match_finished';
      readonly match_id: string;
      readonly home_score: number | null;
      readonly away_score: number | null;
      readonly status: string;
    }
  | {
      readonly event: 'match_event_recorded';
      readonly match_id: string;
      readonly data: MatchEventResponseDto;
    };
