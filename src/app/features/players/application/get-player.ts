import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Player } from '@players/domain/player-model';
import { PlayerRepository } from '@players/domain/player-repository';

@Service({ autoProvided: false })
export class GetPlayer {
  private readonly playerRepository = inject(PlayerRepository);

  execute(id: string): Observable<Player> {
    return this.playerRepository.getById(id);
  }
}
