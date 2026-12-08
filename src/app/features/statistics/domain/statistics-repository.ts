import { Observable } from 'rxjs';
import { StandingRow, TeamSeasonStats } from './statistics-model';

/** Puerto de dominio para estadísticas y clasificación */
export abstract class StatisticsRepository {
  abstract getStandings(seasonId: string): Observable<StandingRow[]>;
  abstract getTeamSeasonStats(
    teamId: string,
    seasonId: string
  ): Observable<TeamSeasonStats>;
}
