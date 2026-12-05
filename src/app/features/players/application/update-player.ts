import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { Player, UpdatePlayerPayload } from '@players/domain/player-model';
import { PlayerRepository } from '@players/domain/player-repository';

@Service({ autoProvided: false })
export class UpdatePlayer {
  private readonly playerRepository = inject(PlayerRepository);

  execute(id: string, payload: UpdatePlayerPayload): Observable<Player> {
    return this.playerRepository.update(id, payload);
  }
}
