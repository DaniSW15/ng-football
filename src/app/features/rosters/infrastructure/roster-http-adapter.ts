import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { RosterRepository } from '@rosters/domain/roster-repository';
import {
  CreateRosterPayload,
  Roster,
  UpdateRosterPayload,
} from '@rosters/domain/roster-model';
import { RosterResponseDto } from './dtos/roster-api-dto';
import { RosterApiMapper } from './roster-api-mapper';

/**
 * Adaptador HTTP para /api/v1/rosters y /api/v1/teams/{team_id}/roster.
 * Implementa el puerto RosterRepository.
 */
@Service({ autoProvided: false })
export class RosterHttpAdapter extends RosterRepository {
  private readonly http = inject(HttpClient);

  override create(payload: CreateRosterPayload): Observable<Roster> {
    const dto = RosterApiMapper.toCreateDto(payload);
    return this.http
      .post<RosterResponseDto>('/rosters', dto)
      .pipe(map(RosterApiMapper.toDomain));
  }

  override getByTeamId(teamId: string, seasonId: string): Observable<Roster[]> {
    const params = new HttpParams().set('season_id', seasonId);
    return this.http
      .get<RosterResponseDto[]>(`/teams/${teamId}/roster`, { params })
      .pipe(map((dtos) => dtos.map(RosterApiMapper.toDomain)));
  }

  override update(
    membershipId: string,
    payload: UpdateRosterPayload
  ): Observable<Roster> {
    const dto = RosterApiMapper.toUpdateDto(payload);
    return this.http
      .patch<RosterResponseDto>(`/rosters/${membershipId}/close`, dto)
      .pipe(map(RosterApiMapper.toDomain));
  }
}
