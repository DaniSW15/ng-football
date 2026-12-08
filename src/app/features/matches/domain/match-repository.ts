import { Observable } from 'rxjs';
import {
  FinishMatchPayload,
  ListMatchesFilters,
  Match,
  RescheduleMatchPayload,
  ScheduleMatchPayload,
  UpdateMatchScorePayload,
} from './match-model';

/**
 * Puerto (interfaz abstracta) — define el contrato de datos para partidos.
 */
export abstract class MatchRepository {
  abstract getAll(filters: ListMatchesFilters): Observable<Match[]>;
  abstract getById(matchId: string): Observable<Match>;
  abstract schedule(payload: ScheduleMatchPayload): Observable<Match>;
  abstract reschedule(
    matchId: string,
    payload: RescheduleMatchPayload
  ): Observable<Match>;
  abstract start(matchId: string): Observable<Match>;
  abstract updateScore(
    matchId: string,
    payload: UpdateMatchScorePayload
  ): Observable<Match>;
  abstract finish(
    matchId: string,
    payload: FinishMatchPayload
  ): Observable<Match>;
}
