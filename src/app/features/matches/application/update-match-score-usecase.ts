import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Match, UpdateMatchScorePayload } from '@matches/domain/match-model';
import { MatchRepository } from '@matches/domain/match-repository';

@Service({ autoProvided: false })
export class UpdateMatchScoreUsecase {
  private readonly matchRepository = inject(MatchRepository);

  execute(
    matchId: string,
    payload: UpdateMatchScorePayload
  ): Observable<Match> {
    return this.matchRepository.updateScore(matchId, payload);
  }
}
