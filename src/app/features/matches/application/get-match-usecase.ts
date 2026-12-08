import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Match } from '@matches/domain/match-model';
import { MatchRepository } from '@matches/domain/match-repository';

@Service({ autoProvided: false })
export class GetMatchUsecase {
  private readonly matchRepository = inject(MatchRepository);

  execute(matchId: string): Observable<Match> {
    return this.matchRepository.getById(matchId);
  }
}
