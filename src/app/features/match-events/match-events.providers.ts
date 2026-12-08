import { Provider } from '@angular/core';
import { PlayerRepository } from '@players/domain/player-repository';
import { PlayerHttpAdapter } from '@players/infrastructure/player-http-adapter';
import { GetPlayers } from '@players/application/get-players';
import { MatchEventRepository } from '@match-events/domain/match-event-repository';
import { MatchLiveStream } from '@match-events/domain/match-live-stream';
import { MatchEventHttpAdapter } from '@match-events/infrastructure/match-event-http-adapter';
import { MatchLiveSocketAdapter } from '@match-events/infrastructure/match-live-socket-adapter';
import { GetMatchEventsUsecase } from '@match-events/application/get-match-events-usecase';
import { RecordMatchEventUsecase } from '@match-events/application/record-match-event-usecase';
import { DeleteMatchEventUsecase } from '@match-events/application/delete-match-event-usecase';
import { MatchEventsStore } from '@match-events/presentation/state/match-events-store';

export const MATCH_EVENTS_PROVIDERS: Provider[] = [
  { provide: MatchEventRepository, useClass: MatchEventHttpAdapter },
  { provide: MatchLiveStream, useClass: MatchLiveSocketAdapter },
  { provide: PlayerRepository, useClass: PlayerHttpAdapter },
  GetMatchEventsUsecase,
  RecordMatchEventUsecase,
  DeleteMatchEventUsecase,
  GetPlayers,
  MatchEventsStore,
];
