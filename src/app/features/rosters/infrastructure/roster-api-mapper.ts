import {
  CreateRosterPayload,
  Roster,
  UpdateRosterPayload,
} from '@rosters/domain/roster-model';
import {
  CreateRosterRequestDto,
  RosterResponseDto,
  UpdateRosterRequestDto,
} from './dtos/roster-api-dto';

/**
 * Mapper: traduce entre el contrato del API (DTO snake_case)
 * y el modelo de dominio puro (camelCase).
 */
export class RosterApiMapper {
  static toDomain(dto: RosterResponseDto): Roster {
    return {
      id: dto.id,
      playerId: dto.player_id,
      teamId: dto.team_id,
      seasonId: dto.season_id,
      startDate: dto.start_date,
      endDate: dto.end_date,
      shirtNumber: dto.shirt_number,
      createdAt: dto.created_at,
    };
  }

  static toCreateDto(payload: CreateRosterPayload): CreateRosterRequestDto {
    const cleanEndDate = payload.endDate?.trim() ?? '';
    return {
      player_id: payload.playerId,
      team_id: payload.teamId,
      season_id: payload.seasonId,
      start_date: payload.startDate,
      end_date: cleanEndDate.length > 0 ? cleanEndDate : null,
      shirt_number: payload.shirtNumber ?? null,
    };
  }

  static toUpdateDto(payload: UpdateRosterPayload): UpdateRosterRequestDto {
    return {
      end_date: payload.endDate,
    };
  }
}
