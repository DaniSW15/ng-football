import { required, schema, validate } from '@angular/forms/signals';
import { applyIntegerRangeRule, applyPlainJsonObjectRule, parsePlainJsonObject } from '@shared';
import { EVENT_TYPES, RecordMatchEventFormModel } from '@match-events/domain/match-event-model';

/** Parsea JSON opcional para `detail`; retorna `null` si está vacío o lanza si es inválido */
export function parseEventDetailJson(raw: string): Record<string, unknown> | null {
  return parsePlainJsonObject(
    raw,
    'El detalle JSON debe ser un objeto (ej. {"body_part": "right_foot"})',
  );
}

/**
 * Esquema Signal Forms para registrar eventos del partido (POST /matches/{id}/events).
 */
export const recordMatchEventSchema = schema<RecordMatchEventFormModel>((event) => {
  required(event.eventType, { message: 'Selecciona el tipo de evento' });
  validate(event.eventType, ({ value }) => {
    if (!EVENT_TYPES.includes(value())) {
      return { kind: 'invalidType', message: 'Tipo de evento no válido' };
    }
    return undefined;
  });

  required(event.minute, { message: 'El minuto es obligatorio' });
  applyIntegerRangeRule(event.minute, {
    min: 0,
    max: 140,
    kind: 'minuteRange',
    integerMessage: 'El minuto debe ser un número entero entre 0 y 140',
    rangeMessage: 'El minuto debe estar comprendido entre 0 y 140',
  });

  applyIntegerRangeRule(event.extraMinute, {
    min: 0,
    kind: 'extraMinute',
    integerMessage: 'El añadido debe ser un entero mayor o igual a 0',
    rangeMessage: 'El añadido debe ser un entero mayor o igual a 0',
  });

  validate(event.relatedPlayerId, ({ value, valueOf }) => {
    const related = value().trim();
    const player = valueOf(event.playerId).trim();
    if (related && player && related === player) {
      return {
        kind: 'samePlayer',
        message: 'El jugador relacionado debe ser distinto al jugador principal',
      };
    }
    return undefined;
  });

  applyPlainJsonObjectRule(
    event.detailJson,
    'El detalle JSON debe ser un objeto (ej. {"body_part": "right_foot"})',
  );
});
