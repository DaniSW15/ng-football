import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { StandingRow } from '@statistics/domain/statistics-model';
import { StatisticsRepository } from '@statistics/domain/statistics-repository';

@Service({ autoProvided: false })
export class GetStandingsUsecase {
  private readonly repository = inject(StatisticsRepository);

  execute(seasonId: string): Observable<StandingRow[]> {
    return this.repository.getStandings(seasonId);
  }
}
