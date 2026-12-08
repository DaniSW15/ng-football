import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { FinishMatchPayload, Match } from '@matches/domain/match-model';
import { MatchRepository } from '@matches/domain/match-repository';

@Service({ autoProvided: false })
export class FinishMatchUsecase {
  private readonly matchRepository = inject(MatchRepository);

  execute(matchId: string, payload: FinishMatchPayload): Observable<Match> {
    return this.matchRepository.finish(matchId, payload);
  }
}
