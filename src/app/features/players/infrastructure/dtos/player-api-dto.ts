export type PrimaryPositionDto = 'GK' | 'DF' | 'MF' | 'FW';
export type PreferredFootDto = 'left' | 'right' | 'both';

/**
 * Contrato exacto del backend FastAPI (/api/v1/players).
 * Create y Update usan extra="forbid".
 */
export interface PlayerResponseDto {
  id: string;
  first_name: string;
  last_name: string;
  primary_position: PrimaryPositionDto;
  known_name: string | null;
  birth_date: string | null;
  nationality_code: string | null;
  preferred_foot: PreferredFootDto | null;
  height_cm: number | null;
  created_at: string;
}

export interface CreatePlayerRequestDto {
  first_name: string;
  last_name: string;
  primary_position: PrimaryPositionDto;
  known_name?: string | null;
  birth_date?: string | null;
  nationality_code?: string | null;
  preferred_foot?: PreferredFootDto | null;
  height_cm?: number | null;
}

export interface UpdatePlayerRequestDto {
  first_name?: string;
  last_name?: string;
  primary_position?: PrimaryPositionDto;
  known_name?: string | null;
  birth_date?: string | null;
  nationality_code?: string | null;
  preferred_foot?: PreferredFootDto | null;
  height_cm?: number | null;
}
