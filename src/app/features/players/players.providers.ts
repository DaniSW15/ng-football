import { Provider } from '@angular/core';
import { PlayerRepository } from '@players/domain/player-repository';
import { PlayerHttpAdapter } from '@players/infrastructure/player-http-adapter';
import { GetPlayers } from '@players/application/get-players';
import { GetPlayer } from '@players/application/get-player';
import { CreatePlayer } from '@players/application/create-player';
import { UpdatePlayer } from '@players/application/update-player';
import { PlayersStore } from '@players/presentation/state/players-store';

export const PLAYERS_PROVIDERS: Provider[] = [
  { provide: PlayerRepository, useClass: PlayerHttpAdapter },
  GetPlayers,
  GetPlayer,
  CreatePlayer,
  UpdatePlayer,
  PlayersStore,
];
