import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ListMatchesFilters, Match } from '@matches/domain/match-model';
import { MatchRepository } from '@matches/domain/match-repository';

@Service({ autoProvided: false })
export class GetMatchesUsecase {
  private readonly matchRepository = inject(MatchRepository);

  execute(filters: ListMatchesFilters): Observable<Match[]> {
    return this.matchRepository.getAll(filters);
  }
}
