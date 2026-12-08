import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Match, RescheduleMatchPayload } from '@matches/domain/match-model';
import { MatchRepository } from '@matches/domain/match-repository';

@Service({ autoProvided: false })
export class RescheduleMatchUsecase {
  private readonly matchRepository = inject(MatchRepository);

  execute(
    matchId: string,
    payload: RescheduleMatchPayload
  ): Observable<Match> {
    return this.matchRepository.reschedule(matchId, payload);
  }
}
