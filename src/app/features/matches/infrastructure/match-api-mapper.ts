import {
  FinishMatchPayload,
  Match,
  RescheduleMatchPayload,
  ScheduleMatchPayload,
  UpdateMatchScorePayload,
} from '@matches/domain/match-model';
import {
  FinishMatchRequestDto,
  MatchResponseDto,
  RescheduleMatchRequestDto,
  ScheduleMatchRequestDto,
  UpdateScoreRequestDto,
} from './dtos/match-api-dto';

/**
 * Mapper: traduce entre el contrato del API (DTO snake_case)
 * y el modelo de dominio puro (camelCase).
 */
export class MatchApiMapper {
  static toDomain(dto: MatchResponseDto): Match {
    return {
      id: dto.id,
      seasonId: dto.season_id,
      homeTeamId: dto.home_team_id,
      awayTeamId: dto.away_team_id,
      kickoffAt: dto.kickoff_at,
      status: dto.status,
      matchday: dto.matchday,
      score: dto.score
        ? { home: dto.score.home, away: dto.score.away }
        : null,
      version: dto.version,
      createdAt: dto.created_at,
      updatedAt: dto.updated_at,
    };
  }

  static toScheduleDto(payload: ScheduleMatchPayload): ScheduleMatchRequestDto {
    return {
      season_id: payload.seasonId,
      home_team_id: payload.homeTeamId,
      away_team_id: payload.awayTeamId,
      kickoff_at: payload.kickoffAt,
      matchday: payload.matchday ?? null,
    };
  }

  static toRescheduleDto(
    payload: RescheduleMatchPayload
  ): RescheduleMatchRequestDto {
    return {
      kickoff_at: payload.kickoffAt,
      matchday: payload.matchday ?? null,
    };
  }

  static toUpdateScoreDto(
    payload: UpdateMatchScorePayload
  ): UpdateScoreRequestDto {
    return {
      home_score: payload.homeScore,
      away_score: payload.awayScore,
    };
  }

  static toFinishDto(payload: FinishMatchPayload): FinishMatchRequestDto {
    return {
      home_score: payload.homeScore ?? null,
      away_score: payload.awayScore ?? null,
    };
  }
}
