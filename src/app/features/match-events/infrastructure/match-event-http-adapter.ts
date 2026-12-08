import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  MatchEvent,
  RecordMatchEventPayload,
} from '@match-events/domain/match-event-model';
import { MatchEventRepository } from '@match-events/domain/match-event-repository';
import { MatchEventResponseDto } from './dtos/match-event-api-dto';
import { MatchEventApiMapper } from './match-event-api-mapper';

/** Adaptador HTTP para /matches/{match_id}/events y /events/{event_id} */
@Service({ autoProvided: false })
export class MatchEventHttpAdapter extends MatchEventRepository {
  private readonly http = inject(HttpClient);

  override getByMatchId(matchId: string): Observable<MatchEvent[]> {
    return this.http
      .get<MatchEventResponseDto[]>(`/matches/${matchId}/events`)
      .pipe(map((dtos) => dtos.map(MatchEventApiMapper.toDomain)));
  }

  override record(
    matchId: string,
    payload: RecordMatchEventPayload
  ): Observable<MatchEvent> {
    const dto = MatchEventApiMapper.toRecordDto(payload);
    return this.http
      .post<MatchEventResponseDto>(`/matches/${matchId}/events`, dto)
      .pipe(map(MatchEventApiMapper.toDomain));
  }

  override delete(eventId: string): Observable<void> {
    return this.http.delete<void>(`/events/${eventId}`);
  }
}
