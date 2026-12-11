import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { IngestionJob } from '@ingestion/domain/ingestion-model';
import { IngestionRepository } from '@ingestion/domain/ingestion-repository';

@Service({ autoProvided: false })
export class GetIngestionJobUsecase {
  private readonly repository = inject(IngestionRepository);

  execute(jobId: string): Observable<IngestionJob> {
    return this.repository.getJobById(jobId);
  }
}
