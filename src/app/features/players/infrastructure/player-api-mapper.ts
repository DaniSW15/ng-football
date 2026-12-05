import {
  CreatePlayerPayload,
  Player,
  UpdatePlayerPayload,
} from '@players/domain/player-model';
import {
  CreatePlayerRequestDto,
  PlayerResponseDto,
  UpdatePlayerRequestDto,
} from './dtos/player-api-dto';

function normalizeOptionalText(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeNationality(
  value: string | null | undefined
): string | null {
  const clean = normalizeOptionalText(value);
  return clean ? clean.toUpperCase() : null;
}

/**
 * Mapper: traduce entre el contrato del API (DTO snake_case)
 * y el modelo de dominio puro (camelCase).
 */
export class PlayerApiMapper {
  static toDomain(dto: PlayerResponseDto): Player {
    return {
      id: dto.id,
      firstName: dto.first_name,
      lastName: dto.last_name,
      primaryPosition: dto.primary_position,
      knownName: dto.known_name,
      birthDate: dto.birth_date,
      nationalityCode: dto.nationality_code,
      preferredFoot: dto.preferred_foot,
      heightCm: dto.height_cm,
      createdAt: dto.created_at,
    };
  }

  static toCreateDto(payload: CreatePlayerPayload): CreatePlayerRequestDto {
    return {
      first_name: payload.firstName.trim(),
      last_name: payload.lastName.trim(),
      primary_position: payload.primaryPosition,
      known_name: normalizeOptionalText(payload.knownName),
      birth_date: normalizeOptionalText(payload.birthDate),
      nationality_code: normalizeNationality(payload.nationalityCode),
      preferred_foot: payload.preferredFoot ?? null,
      height_cm: payload.heightCm ?? null,
    };
  }

  static toUpdateDto(payload: UpdatePlayerPayload): UpdatePlayerRequestDto {
    const dto: UpdatePlayerRequestDto = {};

    if (payload.firstName !== undefined) {
      dto.first_name = payload.firstName.trim();
    }
    if (payload.lastName !== undefined) {
      dto.last_name = payload.lastName.trim();
    }
    if (payload.primaryPosition !== undefined) {
      dto.primary_position = payload.primaryPosition;
    }
    if (payload.knownName !== undefined) {
      const cleanKnown = normalizeOptionalText(payload.knownName);
      if (cleanKnown !== null) {
        dto.known_name = cleanKnown;
      }
    }
    if (payload.birthDate !== undefined) {
      const cleanDate = normalizeOptionalText(payload.birthDate);
      if (cleanDate !== null) {
        dto.birth_date = cleanDate;
      }
    }
    if (payload.nationalityCode !== undefined) {
      const cleanCountry = normalizeNationality(payload.nationalityCode);
      if (cleanCountry !== null) {
        dto.nationality_code = cleanCountry;
      }
    }
    if (payload.preferredFoot !== undefined && payload.preferredFoot !== null) {
      dto.preferred_foot = payload.preferredFoot;
    }
    if (payload.heightCm !== undefined && payload.heightCm !== null) {
      dto.height_cm = payload.heightCm;
    }

    return dto;
  }
}
