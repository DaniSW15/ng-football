import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ScoutingReport } from '@scouting/domain/scouting-model';
import { ScoutingRepository } from '@scouting/domain/scouting-repository';

@Service({ autoProvided: false })
export class GetScoutingReportsUsecase {
  private readonly repository = inject(ScoutingRepository);

  execute(limit = 50): Observable<ScoutingReport[]> {
    return this.repository.getReports(limit);
  }
}
