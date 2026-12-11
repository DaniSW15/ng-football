import { required, schema, validate } from '@angular/forms/signals';
import { applyIntegerRangeRule, applyUuidRule } from '@shared';
import {
  CreateScoutingReportFormModel,
  SearchScoutingFormModel,
} from '@scouting/domain/scouting-model';

export const createScoutingReportSchema = schema<CreateScoutingReportFormModel>((report) => {
  required(report.title, { message: 'El título es obligatorio' });
  validate(report.title, ({ value }) => {
    const len = value().trim().length;
    if (len > 0 && len < 3) {
      return {
        kind: 'minLength',
        message: 'El título debe tener al menos 3 caracteres',
      };
    }
    if (len > 200) {
      return {
        kind: 'maxLength',
        message: 'El título no puede superar 200 caracteres',
      };
    }
    return undefined;
  });

  required(report.content, {
    message: 'El contenido técnico es obligatorio',
  });
  validate(report.content, ({ value }) => {
    const len = value().trim().length;
    if (len > 0 && len < 10) {
      return {
        kind: 'minLength',
        message: 'Describe el informe con al menos 10 caracteres',
      };
    }
    return undefined;
  });

  applyUuidRule(report.matchId, 'Introduce un UUID de partido válido o déjalo vacío');

  validate(report.author, ({ value }) => {
    if (value().trim().length > 100) {
      return {
        kind: 'maxLength',
        message: 'El autor no puede superar 100 caracteres',
      };
    }
    return undefined;
  });
});

export const searchScoutingSchema = schema<SearchScoutingFormModel>((search) => {
  required(search.query, {
    message: 'Introduce al menos 2 caracteres para buscar',
  });
  validate(search.query, ({ value }) => {
    const len = value().trim().length;
    if (len > 0 && len < 2) {
      return {
        kind: 'minLength',
        message: 'La consulta debe tener al menos 2 caracteres',
      };
    }
    return undefined;
  });

  required(search.topK, { message: 'Indica cuántos resultados mostrar' });
  applyIntegerRangeRule(search.topK, {
    min: 1,
    max: 50,
    kind: 'topKRange',
    integerMessage: 'Top K debe ser un entero entre 1 y 50',
    rangeMessage: 'Top K debe estar entre 1 y 50',
  });
});
