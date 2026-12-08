import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Roster } from '@rosters/domain/roster-model';
import { RosterRepository } from '@rosters/domain/roster-repository';

@Service({ autoProvided: false })
export class GetRoster {
  private readonly rosterRepository = inject(RosterRepository);

  execute(teamId: string, seasonId: string): Observable<Roster[]> {
    return this.rosterRepository.getByTeamId(teamId, seasonId);
  }
}
