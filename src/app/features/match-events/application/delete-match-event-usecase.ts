import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { MatchEventRepository } from '@match-events/domain/match-event-repository';

@Service({ autoProvided: false })
export class DeleteMatchEventUsecase {
  private readonly repository = inject(MatchEventRepository);

  execute(eventId: string): Observable<void> {
    return this.repository.delete(eventId);
  }
}
