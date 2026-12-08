import {
  required,
  schema,
  SchemaPath,
  validate,
} from '@angular/forms/signals';
import {
  FinishMatchFormModel,
  RescheduleMatchFormModel,
  ScheduleMatchFormModel,
  UpdateScoreFormModel,
} from '@matches/domain/match-model';

const INTEGER_PATTERN = /^\d+$/;

function applyValidDatetimeRule(path: SchemaPath<string>): void {
  required(path, { message: 'La fecha y hora de inicio son obligatorias' });
  validate(path, ({ value }) => {
    const raw = value().trim();
    if (!raw) {
      return undefined;
    }
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) {
      return { kind: 'invalidDatetime', message: 'Fecha u hora inválida' };
    }
    return undefined;
  });
}

function applyOptionalPositiveIntRule(
  path: SchemaPath<string>,
  label: string
): void {
  validate(path, ({ value }) => {
    const raw = value().trim();
    if (!raw) {
      return undefined;
    }
    if (!INTEGER_PATTERN.test(raw) || Number(raw) <= 0) {
      return {
        kind: 'positiveInt',
        message: `${label} debe ser un entero mayor que 0`,
      };
    }
    return undefined;
  });
}

function applyOptionalNonNegativeIntRule(
  path: SchemaPath<string>,
  label: string
): void {
  validate(path, ({ value }) => {
    const raw = value().trim();
    if (!raw) {
      return undefined;
    }
    if (!INTEGER_PATTERN.test(raw) || Number(raw) < 0) {
      return {
        kind: 'nonNegativeInt',
        message: `${label} debe ser un entero mayor o igual a 0`,
      };
    }
    return undefined;
  });
}

/**
 * Esquema Signal Forms para programar partido (POST /matches).
 */
export const scheduleMatchSchema = schema<ScheduleMatchFormModel>((match) => {
  required(match.homeTeamId, { message: 'Selecciona el equipo local' });
  required(match.awayTeamId, { message: 'Selecciona el equipo visitante' });
  validate(match.awayTeamId, ({ value, valueOf }) => {
    const away = value();
    const home = valueOf(match.homeTeamId);
    if (away && home && away === home) {
      return {
        kind: 'sameTeam',
        message: 'El equipo visitante debe ser distinto al equipo local',
      };
    }
    return undefined;
  });

  applyValidDatetimeRule(match.kickoffAt);
  applyOptionalPositiveIntRule(match.matchday, 'La jornada');
});

/**
 * Esquema Signal Forms para reprogramar partido (PATCH /matches/{id}/schedule).
 */
export const rescheduleMatchSchema = schema<RescheduleMatchFormModel>(
  (match) => {
    applyValidDatetimeRule(match.kickoffAt);
    applyOptionalPositiveIntRule(match.matchday, 'La jornada');
  }
);

/**
 * Esquema Signal Forms para actualizar marcador en vivo (PATCH /matches/{id}/score).
 */
export const updateScoreSchema = schema<UpdateScoreFormModel>((score) => {
  required(score.homeScore, { message: 'Ingresa los goles del local' });
  applyOptionalNonNegativeIntRule(score.homeScore, 'Goles local');

  required(score.awayScore, { message: 'Ingresa los goles del visitante' });
  applyOptionalNonNegativeIntRule(score.awayScore, 'Goles visitante');
});

/**
 * Esquema Signal Forms para finalizar partido (POST /matches/{id}/finish).
 */
export const finishMatchSchema = schema<FinishMatchFormModel>((score) => {
  applyOptionalNonNegativeIntRule(score.homeScore, 'Goles local');
  applyOptionalNonNegativeIntRule(score.awayScore, 'Goles visitante');

  validate(score.awayScore, ({ value, valueOf }) => {
    const away = value().trim();
    const home = valueOf(score.homeScore).trim();
    if ((away && !home) || (!away && home)) {
      return {
        kind: 'incompleteScore',
        message: 'Indica ambos marcadores o deja ambos vacíos',
      };
    }
    return undefined;
  });
});
