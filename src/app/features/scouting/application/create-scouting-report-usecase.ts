import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateScoutingReportPayload, ScoutingReport } from '@scouting/domain/scouting-model';
import { ScoutingRepository } from '@scouting/domain/scouting-repository';

@Service({ autoProvided: false })
export class CreateScoutingReportUsecase {
  private readonly repository = inject(ScoutingRepository);

  execute(payload: CreateScoutingReportPayload): Observable<ScoutingReport> {
    return this.repository.createReport(payload);
  }
}
