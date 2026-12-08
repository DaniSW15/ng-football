import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { StandingRow, TeamSeasonStats } from '@statistics/domain/statistics-model';
import { StatisticsRepository } from '@statistics/domain/statistics-repository';
import {
  StandingRowResponseDto,
  TeamSeasonStatsResponseDto,
} from './dtos/statistics-api-dto';
import { StatisticsApiMapper } from './statistics-api-mapper';

/**
 * Adaptador HTTP para los endpoints de estadísticas y clasificación.
 */
@Service({ autoProvided: false })
export class StatisticsHttpAdapter extends StatisticsRepository {
  private readonly http = inject(HttpClient);

  override getStandings(seasonId: string): Observable<StandingRow[]> {
    return this.http
      .get<StandingRowResponseDto[]>(`/seasons/${seasonId}/standings`)
      .pipe(map((dtos) => dtos.map(StatisticsApiMapper.toStandingRowDomain)));
  }

  override getTeamSeasonStats(
    teamId: string,
    seasonId: string
  ): Observable<TeamSeasonStats> {
    const params = new HttpParams().set('season_id', seasonId);
    return this.http
      .get<TeamSeasonStatsResponseDto>(`/teams/${teamId}/statistics`, { params })
      .pipe(map(StatisticsApiMapper.toTeamStatsDomain));
  }
}
