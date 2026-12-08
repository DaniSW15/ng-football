import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { MatchEvent } from '@match-events/domain/match-event-model';
import { MatchEventRepository } from '@match-events/domain/match-event-repository';

@Service({ autoProvided: false })
export class GetMatchEventsUsecase {
  private readonly repository = inject(MatchEventRepository);

  execute(matchId: string): Observable<MatchEvent[]> {
    return this.repository.getByMatchId(matchId);
  }
}
