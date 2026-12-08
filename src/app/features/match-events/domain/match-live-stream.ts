import { Observable } from 'rxjs';
import { MatchLiveEvent } from './match-event-model';

/** Puerto de dominio para el stream WebSocket de partido en vivo */
export abstract class MatchLiveStream {
  abstract connect(matchId: string): Observable<MatchLiveEvent>;
}
