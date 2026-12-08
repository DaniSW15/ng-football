/** Entidad de dominio para pertenencia de un jugador a una plantilla */
export interface Roster {
  readonly id: string;
  readonly playerId: string;
  readonly teamId: string;
  readonly seasonId: string;
  /** Fecha calendario ISO (YYYY-MM-DD) sin zona horaria */
  readonly startDate: string;
  /** Fecha calendario ISO (YYYY-MM-DD) sin zona horaria */
  readonly endDate: string | null;
  readonly shirtNumber: number | null;
  readonly createdAt: string;
}

/** Payload para inscribir jugador en plantilla (POST /api/v1/rosters) */
export interface CreateRosterPayload {
  readonly playerId: string;
  readonly teamId: string;
  readonly seasonId: string;
  readonly startDate: string;
  readonly endDate?: string | null;
  readonly shirtNumber?: number | null;
}

/** Payload para cerrar vinculación en plantilla (PATCH /api/v1/rosters/{id}/close) */
export interface UpdateRosterPayload {
  readonly endDate: string;
}

/** Modelo Signal Forms para registrar un jugador en plantilla */
export interface CreateRosterFormModel {
  readonly playerId: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly shirtNumber: string;
}

/** Modelo Signal Forms para finalizar vinculación en plantilla */
export interface CloseRosterFormModel {
  readonly endDate: string;
}
