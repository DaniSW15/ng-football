import { required, schema } from '@angular/forms/signals';
import { applyUuidRule } from '@shared';
import {
  IngestFixturesFormModel,
  IngestMatchResultFormModel,
  JobLookupFormModel,
} from '@ingestion/domain/ingestion-model';

export const ingestFixturesSchema = schema<IngestFixturesFormModel>((fixtures) => {
  required(fixtures.seasonId, {
    message: 'Selecciona o introduce el UUID de la temporada',
  });
  applyUuidRule(fixtures.seasonId, 'El ID de temporada debe ser un UUID válido');
  required(fixtures.source, { message: 'Selecciona una fuente de ingesta' });
});

export const ingestMatchResultSchema = schema<IngestMatchResultFormModel>((matchResult) => {
  required(matchResult.matchId, {
    message: 'Selecciona o introduce el UUID del partido',
  });
  applyUuidRule(matchResult.matchId, 'El ID del partido debe ser un UUID válido');
  required(matchResult.source, { message: 'Selecciona una fuente de ingesta' });
});

export const jobLookupSchema = schema<JobLookupFormModel>((lookup) => {
  required(lookup.jobId, {
    message: 'Introduce el UUID del trabajo de ingesta',
  });
  applyUuidRule(lookup.jobId, 'Introduce un UUID de trabajo válido');
});
