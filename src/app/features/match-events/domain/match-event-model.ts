export const EVENT_TYPES = [
  'goal',
  'penalty_goal',
  'own_goal',
  'yellow_card',
  'red_card',
  'substitution',
  'var_decision',
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

/** Entidad de dominio para un evento del partido */
export interface MatchEvent {
  readonly id: string;
  readonly matchId: string;
  readonly eventType: EventType;
  readonly minute: number;
  readonly extraMinute: number;
  readonly teamId: string | null;
  readonly playerId: string | null;
  readonly relatedPlayerId: string | null;
  readonly detail: Record<string, unknown> | null;
  readonly createdAt: string;
}

/** Payload para registrar evento (POST /api/v1/matches/{match_id}/events) */
export interface RecordMatchEventPayload {
  readonly eventType: EventType;
  readonly minute: number;
  readonly extraMinute: number;
  readonly teamId: string | null;
  readonly playerId: string | null;
  readonly relatedPlayerId: string | null;
  readonly detail: Record<string, unknown> | null;
}

/** Modelo Signal Forms para registrar un evento */
export interface RecordMatchEventFormModel {
  readonly eventType: EventType;
  readonly minute: string;
  readonly extraMinute: string;
  readonly teamId: string;
  readonly playerId: string;
  readonly relatedPlayerId: string;
  readonly detailJson: string;
}

export type MatchLiveConnectionState =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'error';

/** Eventos entrantes desde WS /api/v1/matches/{match_id}/live */
export type MatchLiveEvent =
  | {
      readonly kind: 'connected';
      readonly matchId: string;
      readonly message: string;
    }
  | {
      readonly kind: 'pong';
      readonly receivedAt: string;
    }
  | {
      readonly kind: 'match_started';
      readonly matchId: string;
      readonly status: string;
    }
  | {
      readonly kind: 'match_score_updated';
      readonly matchId: string;
      readonly homeScore: number;
      readonly awayScore: number;
    }
  | {
      readonly kind: 'match_finished';
      readonly matchId: string;
      readonly homeScore: number | null;
      readonly awayScore: number | null;
      readonly status: string;
    }
  | {
      readonly kind: 'match_event_recorded';
      readonly matchId: string;
      readonly event: MatchEvent;
    };
