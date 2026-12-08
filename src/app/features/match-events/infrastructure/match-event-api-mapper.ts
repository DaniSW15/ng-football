import {
  MatchEvent,
  MatchLiveEvent,
  RecordMatchEventPayload,
} from '@match-events/domain/match-event-model';
import {
  LiveSocketMessageDto,
  MatchEventResponseDto,
  RecordMatchEventRequestDto,
} from './dtos/match-event-api-dto';

/** Mapeador entre DTOs HTTP/WebSocket de eventos y entidades de dominio */
export class MatchEventApiMapper {
  static toDomain(dto: MatchEventResponseDto): MatchEvent {
    return {
      id: dto.id,
      matchId: dto.match_id,
      eventType: dto.event_type,
      minute: dto.minute,
      extraMinute: dto.extra_minute,
      teamId: dto.team_id,
      playerId: dto.player_id,
      relatedPlayerId: dto.related_player_id,
      detail: dto.detail,
      createdAt: dto.created_at,
    };
  }

  static toRecordDto(
    payload: RecordMatchEventPayload
  ): RecordMatchEventRequestDto {
    return {
      event_type: payload.eventType,
      minute: payload.minute,
      extra_minute: payload.extraMinute,
      team_id: payload.teamId,
      player_id: payload.playerId,
      related_player_id: payload.relatedPlayerId,
      detail: payload.detail,
    };
  }

  static parseLiveMessage(raw: unknown): MatchLiveEvent | null {
    if (typeof raw !== 'string') {
      return null;
    }
    if (raw === 'pong') {
      return {
        kind: 'pong',
        receivedAt: new Date().toISOString(),
      };
    }

    let parsed: LiveSocketMessageDto;
    try {
      parsed = JSON.parse(raw) as LiveSocketMessageDto;
    } catch {
      return null;
    }

    if (!parsed || typeof parsed !== 'object' || !('event' in parsed)) {
      return null;
    }

    switch (parsed.event) {
      case 'connected':
        return {
          kind: 'connected',
          matchId: parsed.match_id,
          message: parsed.message,
        };
      case 'match_started':
        return {
          kind: 'match_started',
          matchId: parsed.match_id,
          status: parsed.status,
        };
      case 'match_score_updated':
        return {
          kind: 'match_score_updated',
          matchId: parsed.match_id,
          homeScore: parsed.home_score,
          awayScore: parsed.away_score,
        };
      case 'match_finished':
        return {
          kind: 'match_finished',
          matchId: parsed.match_id,
          homeScore: parsed.home_score,
          awayScore: parsed.away_score,
          status: parsed.status,
        };
      case 'match_event_recorded':
        return {
          kind: 'match_event_recorded',
          matchId: parsed.match_id,
          event: MatchEventApiMapper.toDomain(parsed.data),
        };
      default:
        return null;
    }
  }
}
