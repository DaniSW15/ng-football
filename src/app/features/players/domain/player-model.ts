export type PrimaryPosition = 'GK' | 'DF' | 'MF' | 'FW';
export type PreferredFoot = 'left' | 'right' | 'both';

export const PRIMARY_POSITIONS: readonly PrimaryPosition[] = [
  'GK',
  'DF',
  'MF',
  'FW',
] as const;

export const PREFERRED_FEET: readonly PreferredFoot[] = [
  'left',
  'right',
  'both',
] as const;

/** Entidad de dominio pura para Jugador */
export interface Player {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly primaryPosition: PrimaryPosition;
  readonly knownName: string | null;
  /** Fecha calendario ISO (YYYY-MM-DD) sin zona horaria */
  readonly birthDate: string | null;
  readonly nationalityCode: string | null;
  readonly preferredFoot: PreferredFoot | null;
  readonly heightCm: number | null;
  readonly createdAt: string;
}

/** Payload para creación (POST /api/v1/players) */
export interface CreatePlayerPayload {
  readonly firstName: string;
  readonly lastName: string;
  readonly primaryPosition: PrimaryPosition;
  readonly knownName?: string | null;
  readonly birthDate?: string | null;
  readonly nationalityCode?: string | null;
  readonly preferredFoot?: PreferredFoot | null;
  readonly heightCm?: number | null;
}

/** Payload parcial para actualización (PATCH /api/v1/players/{player_id}) */
export interface UpdatePlayerPayload {
  readonly firstName?: string;
  readonly lastName?: string;
  readonly primaryPosition?: PrimaryPosition;
  readonly knownName?: string | null;
  readonly birthDate?: string | null;
  readonly nationalityCode?: string | null;
  readonly preferredFoot?: PreferredFoot | null;
  readonly heightCm?: number | null;
}

/** Filtros opcionales para listado (GET /api/v1/players) */
export interface ListPlayersFilters {
  readonly search?: string | null;
  readonly position?: PrimaryPosition | null;
}

/** Modelo Signal Forms para crear o editar un jugador */
export interface PlayerFormModel {
  readonly firstName: string;
  readonly lastName: string;
  readonly primaryPosition: PrimaryPosition;
  readonly knownName: string;
  readonly birthDate: string;
  readonly nationalityCode: string;
  readonly preferredFoot: '' | PreferredFoot;
  readonly heightCm: string;
}

// Aliases para compatibilidad
export type CreatePlayerFormModel = PlayerFormModel;
export type UpdatePlayerRequest = UpdatePlayerPayload;
export type PlayerModel = Player;
export type CreatePlayerModel = CreatePlayerPayload;
