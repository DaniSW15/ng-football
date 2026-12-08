import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Roster, UpdateRosterPayload } from '@rosters/domain/roster-model';
import { RosterRepository } from '@rosters/domain/roster-repository';

@Service({ autoProvided: false })
export class UpdateRoster {
  private readonly rosterRepository = inject(RosterRepository);

  execute(membershipId: string, payload: UpdateRosterPayload): Observable<Roster> {
    return this.rosterRepository.update(membershipId, payload);
  }
}
