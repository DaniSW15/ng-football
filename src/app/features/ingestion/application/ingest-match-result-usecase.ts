import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { IngestionJob, IngestMatchResultPayload } from '@ingestion/domain/ingestion-model';
import { IngestionRepository } from '@ingestion/domain/ingestion-repository';

@Service({ autoProvided: false })
export class IngestMatchResultUsecase {
  private readonly repository = inject(IngestionRepository);

  execute(payload: IngestMatchResultPayload): Observable<IngestionJob> {
    return this.repository.ingestMatchResult(payload.matchId, payload.source);
  }
}
