import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { TeamSeasonStats } from '@statistics/domain/statistics-model';
import { StatisticsRepository } from '@statistics/domain/statistics-repository';

@Service({ autoProvided: false })
export class GetTeamSeasonStatsUsecase {
  private readonly repository = inject(StatisticsRepository);

  execute(teamId: string, seasonId: string): Observable<TeamSeasonStats> {
    return this.repository.getTeamSeasonStats(teamId, seasonId);
  }
}
