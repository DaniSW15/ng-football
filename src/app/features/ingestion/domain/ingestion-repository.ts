import { Observable } from 'rxjs';
import { IngestionJob, IngestionSource } from './ingestion-model';

/** Puerto de dominio para tareas e ingesta de datos deportivos */
export abstract class IngestionRepository {
  abstract ingestSeasonFixtures(
    seasonId: string,
    source: IngestionSource,
  ): Observable<IngestionJob>;
  abstract ingestMatchResult(matchId: string, source: IngestionSource): Observable<IngestionJob>;
  abstract getJobById(jobId: string): Observable<IngestionJob>;
  abstract getJobs(limit?: number): Observable<IngestionJob[]>;
}
