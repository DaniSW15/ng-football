import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  FinishMatchPayload,
  ListMatchesFilters,
  Match,
  RescheduleMatchPayload,
  ScheduleMatchPayload,
  UpdateMatchScorePayload,
} from '@matches/domain/match-model';
import { MatchRepository } from '@matches/domain/match-repository';
import { MatchResponseDto } from './dtos/match-api-dto';
import { MatchApiMapper } from './match-api-mapper';

/**
 * Adaptador HTTP para /api/v1/matches.
 * Implementa el puerto MatchRepository.
 */
@Service({ autoProvided: false })
export class MatchHttpAdapter extends MatchRepository {
  private readonly http = inject(HttpClient);

  override getAll(filters: ListMatchesFilters): Observable<Match[]> {
    let params = new HttpParams().set('season_id', filters.seasonId);
    if (filters.status) {
      params = params.set('status', filters.status);
    }
    if (filters.matchday !== undefined && filters.matchday !== null) {
      params = params.set('matchday', String(filters.matchday));
    }

    return this.http
      .get<MatchResponseDto[]>('/matches', { params })
      .pipe(map((dtos) => dtos.map(MatchApiMapper.toDomain)));
  }

  override getById(matchId: string): Observable<Match> {
    return this.http
      .get<MatchResponseDto>(`/matches/${matchId}`)
      .pipe(map(MatchApiMapper.toDomain));
  }

  override schedule(payload: ScheduleMatchPayload): Observable<Match> {
    const dto = MatchApiMapper.toScheduleDto(payload);
    return this.http
      .post<MatchResponseDto>('/matches', dto)
      .pipe(map(MatchApiMapper.toDomain));
  }

  override reschedule(
    matchId: string,
    payload: RescheduleMatchPayload
  ): Observable<Match> {
    const dto = MatchApiMapper.toRescheduleDto(payload);
    return this.http
      .patch<MatchResponseDto>(`/matches/${matchId}/schedule`, dto)
      .pipe(map(MatchApiMapper.toDomain));
  }

  override start(matchId: string): Observable<Match> {
    return this.http
      .post<MatchResponseDto>(`/matches/${matchId}/start`, null)
      .pipe(map(MatchApiMapper.toDomain));
  }

  override updateScore(
    matchId: string,
    payload: UpdateMatchScorePayload
  ): Observable<Match> {
    const dto = MatchApiMapper.toUpdateScoreDto(payload);
    return this.http
      .patch<MatchResponseDto>(`/matches/${matchId}/score`, dto)
      .pipe(map(MatchApiMapper.toDomain));
  }

  override finish(
    matchId: string,
    payload: FinishMatchPayload
  ): Observable<Match> {
    const dto = MatchApiMapper.toFinishDto(payload);
    return this.http
      .post<MatchResponseDto>(`/matches/${matchId}/finish`, dto)
      .pipe(map(MatchApiMapper.toDomain));
  }
}
