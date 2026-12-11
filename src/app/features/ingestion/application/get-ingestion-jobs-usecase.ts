import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { IngestionJob } from '@ingestion/domain/ingestion-model';
import { IngestionRepository } from '@ingestion/domain/ingestion-repository';

@Service({ autoProvided: false })
export class GetIngestionJobsUsecase {
  private readonly repository = inject(IngestionRepository);

  execute(limit = 20): Observable<IngestionJob[]> {
    return this.repository.getJobs(limit);
  }
}
