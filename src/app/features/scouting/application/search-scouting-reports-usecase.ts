import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ScoredScoutingReport,
  SearchScoutingReportsPayload,
} from '@scouting/domain/scouting-model';
import { ScoutingRepository } from '@scouting/domain/scouting-repository';

@Service({ autoProvided: false })
export class SearchScoutingReportsUsecase {
  private readonly repository = inject(ScoutingRepository);

  execute(payload: SearchScoutingReportsPayload): Observable<ScoredScoutingReport[]> {
    return this.repository.searchReports(payload);
  }
}
