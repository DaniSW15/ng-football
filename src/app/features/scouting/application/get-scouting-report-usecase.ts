import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ScoutingReport } from '@scouting/domain/scouting-model';
import { ScoutingRepository } from '@scouting/domain/scouting-repository';

@Service({ autoProvided: false })
export class GetScoutingReportUsecase {
  private readonly repository = inject(ScoutingRepository);

  execute(reportId: string): Observable<ScoutingReport> {
    return this.repository.getReportById(reportId);
  }
}
