import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateRosterPayload, Roster } from '@rosters/domain/roster-model';
import { RosterRepository } from '@rosters/domain/roster-repository';

@Service({ autoProvided: false })
export class CreateRoster {
  private readonly rosterRepository = inject(RosterRepository);

  execute(payload: CreateRosterPayload): Observable<Roster> {
    return this.rosterRepository.create(payload);
  }
}
