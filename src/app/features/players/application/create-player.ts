import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { CreatePlayerPayload, Player } from '@players/domain/player-model';
import { PlayerRepository } from '@players/domain/player-repository';

@Service({ autoProvided: false })
export class CreatePlayer {
  private readonly playerRepository = inject(PlayerRepository);

  execute(payload: CreatePlayerPayload): Observable<Player> {
    return this.playerRepository.create(payload);
  }
}
