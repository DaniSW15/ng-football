import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  CreateScoutingReportPayload,
  ScoredScoutingReport,
  ScoutingReport,
  SearchScoutingReportsPayload,
} from '@scouting/domain/scouting-model';
import { ScoutingRepository } from '@scouting/domain/scouting-repository';
import {
  ScoredScoutingReportResponseDto,
  ScoutingReportResponseDto,
} from './dtos/scouting-api-dto';
import { ScoutingApiMapper } from './scouting-api-mapper';

/**
 * Adaptador HTTP para /api/v1/scouting/reports.
 */
@Service({ autoProvided: false })
export class ScoutingHttpAdapter extends ScoutingRepository {
  private readonly http = inject(HttpClient);

  override getReports(limit = 50): Observable<ScoutingReport[]> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http
      .get<ScoutingReportResponseDto[]>('/scouting/reports', { params })
      .pipe(map((dtos) => dtos.map(ScoutingApiMapper.toDomain)));
  }

  override getReportById(reportId: string): Observable<ScoutingReport> {
    return this.http
      .get<ScoutingReportResponseDto>(`/scouting/reports/${reportId}`)
      .pipe(map(ScoutingApiMapper.toDomain));
  }

  override createReport(payload: CreateScoutingReportPayload): Observable<ScoutingReport> {
    const dto = ScoutingApiMapper.toCreateDto(payload);
    return this.http
      .post<ScoutingReportResponseDto>('/scouting/reports', dto)
      .pipe(map(ScoutingApiMapper.toDomain));
  }

  override searchReports(
    payload: SearchScoutingReportsPayload,
  ): Observable<ScoredScoutingReport[]> {
    const dto = ScoutingApiMapper.toSearchDto(payload);
    return this.http
      .post<ScoredScoutingReportResponseDto[]>('/scouting/reports/search', dto)
      .pipe(map((dtos) => dtos.map(ScoutingApiMapper.toScoredDomain)));
  }
}
