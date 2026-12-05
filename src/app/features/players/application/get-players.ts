import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ListPlayersFilters, Player } from '@players/domain/player-model';
import { PlayerRepository } from '@players/domain/player-repository';

@Service({ autoProvided: false })
export class GetPlayers {
  private readonly playerRepository = inject(PlayerRepository);

  execute(filters?: ListPlayersFilters): Observable<Player[]> {
    return this.playerRepository.getAll(filters);
  }
}
