import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Match, ScheduleMatchPayload } from '@matches/domain/match-model';
import { MatchRepository } from '@matches/domain/match-repository';

@Service({ autoProvided: false })
export class ScheduleMatchUsecase {
  private readonly matchRepository = inject(MatchRepository);

  execute(payload: ScheduleMatchPayload): Observable<Match> {
    return this.matchRepository.schedule(payload);
  }
}
