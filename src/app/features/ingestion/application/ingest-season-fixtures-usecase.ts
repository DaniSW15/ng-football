import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { IngestionJob, IngestSeasonFixturesPayload } from '@ingestion/domain/ingestion-model';
import { IngestionRepository } from '@ingestion/domain/ingestion-repository';

@Service({ autoProvided: false })
export class IngestSeasonFixturesUsecase {
  private readonly repository = inject(IngestionRepository);

  execute(payload: IngestSeasonFixturesPayload): Observable<IngestionJob> {
    return this.repository.ingestSeasonFixtures(payload.seasonId, payload.source);
  }
}
