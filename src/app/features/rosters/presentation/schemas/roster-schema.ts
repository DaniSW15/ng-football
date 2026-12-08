import { required, schema, validate } from '@angular/forms/signals';
import {
  CloseRosterFormModel,
  CreateRosterFormModel,
  CreateRosterPayload,
} from '@rosters/domain/roster-model';
import {
  ISO_DATE_PATTERN,
  isValidCalendarDate,
} from '@rosters/domain/roster-date.utils';

const INTEGER_PATTERN = /^\d+$/;

/**
 * Esquema Signal Forms para registrar un jugador en plantilla (POST /rosters).
 */
export const createRosterSchema = schema<CreateRosterFormModel>((roster) => {
  required(roster.playerId, { message: 'Selecciona un jugador' });

  required(roster.startDate, { message: 'La fecha de inicio es obligatoria' });
  validate(roster.startDate, ({ value }) => {
    const val = value().trim();
    if (!val) {
      return undefined;
    }
    if (!ISO_DATE_PATTERN.test(val) || !isValidCalendarDate(val)) {
      return {
        kind: 'invalidDate',
        message: 'Usa una fecha válida (YYYY-MM-DD)',
      };
    }
    return undefined;
  });

  validate(roster.endDate, ({ value, valueOf }) => {
    const end = value().trim();
    if (!end) {
      return undefined;
    }
    if (!ISO_DATE_PATTERN.test(end) || !isValidCalendarDate(end)) {
      return {
        kind: 'invalidDate',
        message: 'Usa una fecha válida (YYYY-MM-DD)',
      };
    }
    const start = valueOf(roster.startDate).trim();
    if (start && isValidCalendarDate(start) && end < start) {
      return {
        kind: 'dateRange',
        message: 'La fecha de fin no puede ser anterior a la de inicio',
      };
    }
    return undefined;
  });

  validate(roster.shirtNumber, ({ value }) => {
    const raw = value().trim();
    if (!raw) {
      return undefined;
    }
    if (!INTEGER_PATTERN.test(raw)) {
      return {
        kind: 'integer',
        message: 'Ingresa un número de dorsal entero',
      };
    }
    const num = Number(raw);
    if (num < 1 || num > 99) {
      return {
        kind: 'range',
        message: 'El dorsal debe estar entre 1 y 99',
      };
    }
    return undefined;
  });
});

export interface CloseRosterPeriodFormModel extends CloseRosterFormModel {
  readonly startDate: string;
}

/**
 * Esquema Signal Forms para cerrar vinculación (PATCH /rosters/{id}/close).
 */
export const closeRosterSchema = schema<CloseRosterPeriodFormModel>((form) => {
  required(form.endDate, { message: 'La fecha de cierre es obligatoria' });
  validate(form.endDate, ({ value, valueOf }) => {
    const end = value().trim();
    if (!end) {
      return undefined;
    }
    if (!ISO_DATE_PATTERN.test(end) || !isValidCalendarDate(end)) {
      return {
        kind: 'invalidDate',
        message: 'Usa una fecha válida (YYYY-MM-DD)',
      };
    }
    const start = valueOf(form.startDate).trim();
    if (start && isValidCalendarDate(start) && end < start) {
      return {
        kind: 'dateRange',
        message: 'La fecha de cierre no puede ser anterior al inicio',
      };
    }
    return undefined;
  });
});

export function toCreateRosterPayload(
  model: CreateRosterFormModel,
  teamId: string,
  seasonId: string
): CreateRosterPayload {
  const end = model.endDate.trim();
  const shirt = model.shirtNumber.trim();
  return {
    playerId: model.playerId,
    teamId,
    seasonId,
    startDate: model.startDate.trim(),
    endDate: end.length > 0 ? end : null,
    shirtNumber: shirt.length > 0 ? Number(shirt) : null,
  };
}
