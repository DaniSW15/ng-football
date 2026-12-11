import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { IngestionJob, IngestionSource } from '@ingestion/domain/ingestion-model';
import { IngestionRepository } from '@ingestion/domain/ingestion-repository';
import { IngestionJobResponseDto } from './dtos/ingestion-api-dto';
import { IngestionApiMapper } from './ingestion-api-mapper';

/**
 * Adaptador HTTP para /api/v1/ingestion.
 */
@Service({ autoProvided: false })
export class IngestionHttpAdapter extends IngestionRepository {
  private readonly http = inject(HttpClient);

  override ingestSeasonFixtures(
    seasonId: string,
    source: IngestionSource,
  ): Observable<IngestionJob> {
    return this.http
      .post<IngestionJobResponseDto>(
        `/ingestion/seasons/${seasonId}/fixtures`,
        IngestionApiMapper.toTriggerDto(source),
      )
      .pipe(map(IngestionApiMapper.toDomain));
  }

  override ingestMatchResult(matchId: string, source: IngestionSource): Observable<IngestionJob> {
    return this.http
      .post<IngestionJobResponseDto>(
        `/ingestion/matches/${matchId}/result`,
        IngestionApiMapper.toTriggerDto(source),
      )
      .pipe(map(IngestionApiMapper.toDomain));
  }

  override getJobById(jobId: string): Observable<IngestionJob> {
    return this.http
      .get<IngestionJobResponseDto>(`/ingestion/jobs/${jobId}`)
      .pipe(map(IngestionApiMapper.toDomain));
  }

  override getJobs(limit = 20): Observable<IngestionJob[]> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http
      .get<IngestionJobResponseDto[]>('/ingestion/jobs', { params })
      .pipe(map((dtos) => dtos.map(IngestionApiMapper.toDomain)));
  }
}
