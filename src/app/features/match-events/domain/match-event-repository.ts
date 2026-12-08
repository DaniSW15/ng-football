import { Observable } from 'rxjs';
import { MatchEvent, RecordMatchEventPayload } from './match-event-model';

/** Puerto de dominio para eventos de partido */
export abstract class MatchEventRepository {
  abstract getByMatchId(matchId: string): Observable<MatchEvent[]>;
  abstract record(
    matchId: string,
    payload: RecordMatchEventPayload
  ): Observable<MatchEvent>;
  abstract delete(eventId: string): Observable<void>;
}
