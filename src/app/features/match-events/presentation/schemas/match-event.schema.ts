import { required, schema, validate } from '@angular/forms/signals';
import {
  EVENT_TYPES,
  RecordMatchEventFormModel,
} from '@match-events/domain/match-event-model';

const INTEGER_PATTERN = /^\d+$/;

/** Parsea JSON opcional para `detail`; retorna `null` si está vacío o lanza si es inválido */
export function parseEventDetailJson(
  raw: string
): Record<string, unknown> | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  const parsed: unknown = JSON.parse(trimmed);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error(
      'El detalle JSON debe ser un objeto (ej. {"body_part": "right_foot"})'
    );
  }
  return parsed as Record<string, unknown>;
}

/**
 * Esquema Signal Forms para registrar eventos del partido (POST /matches/{id}/events).
 */
export const recordMatchEventSchema = schema<RecordMatchEventFormModel>(
  (event) => {
    required(event.eventType, { message: 'Selecciona el tipo de evento' });
    validate(event.eventType, ({ value }) => {
      if (!EVENT_TYPES.includes(value())) {
        return { kind: 'invalidType', message: 'Tipo de evento no válido' };
      }
      return undefined;
    });

    required(event.minute, { message: 'El minuto es obligatorio' });
    validate(event.minute, ({ value }) => {
      const raw = value().trim();
      if (!raw) {
        return undefined;
      }
      if (!INTEGER_PATTERN.test(raw)) {
        return {
          kind: 'minuteFormat',
          message: 'El minuto debe ser un número entero entre 0 y 140',
        };
      }
      const parsed = Number(raw);
      if (parsed < 0 || parsed > 140) {
        return {
          kind: 'minuteRange',
          message: 'El minuto debe estar comprendido entre 0 y 140',
        };
      }
      return undefined;
    });

    validate(event.extraMinute, ({ value }) => {
      const raw = value().trim();
      if (!raw) {
        return undefined;
      }
      if (!INTEGER_PATTERN.test(raw) || Number(raw) < 0) {
        return {
          kind: 'extraMinute',
          message: 'El añadido debe ser un entero mayor o igual a 0',
        };
      }
      return undefined;
    });

    validate(event.relatedPlayerId, ({ value, valueOf }) => {
      const related = value().trim();
      const player = valueOf(event.playerId).trim();
      if (related && player && related === player) {
        return {
          kind: 'samePlayer',
          message:
            'El jugador relacionado debe ser distinto al jugador principal',
        };
      }
      return undefined;
    });

    validate(event.detailJson, ({ value }) => {
      const raw = value().trim();
      if (!raw) {
        return undefined;
      }
      try {
        parseEventDetailJson(raw);
        return undefined;
      } catch (err) {
        return {
          kind: 'invalidJsonDetail',
          message:
            err instanceof Error
              ? err.message
              : 'JSON inválido para el detalle adicional',
        };
      }
    });
  }
);
