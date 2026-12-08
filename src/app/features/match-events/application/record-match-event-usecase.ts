import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import {
  MatchEvent,
  RecordMatchEventPayload,
} from '@match-events/domain/match-event-model';
import { MatchEventRepository } from '@match-events/domain/match-event-repository';

@Service({ autoProvided: false })
export class RecordMatchEventUsecase {
  private readonly repository = inject(MatchEventRepository);

  execute(
    matchId: string,
    payload: RecordMatchEventPayload
  ): Observable<MatchEvent> {
    return this.repository.record(matchId, payload);
  }
}
