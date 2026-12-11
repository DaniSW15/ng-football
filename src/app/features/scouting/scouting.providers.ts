import { Provider } from '@angular/core';
import { PlayerRepository } from '@players/domain/player-repository';
import { PlayerHttpAdapter } from '@players/infrastructure/player-http-adapter';
import { GetPlayers } from '@players/application/get-players';
import { ScoutingRepository } from '@scouting/domain/scouting-repository';
import { ScoutingHttpAdapter } from '@scouting/infrastructure/scouting-http-adapter';
import { GetScoutingReportsUsecase } from '@scouting/application/get-scouting-reports-usecase';
import { GetScoutingReportUsecase } from '@scouting/application/get-scouting-report-usecase';
import { CreateScoutingReportUsecase } from '@scouting/application/create-scouting-report-usecase';
import { SearchScoutingReportsUsecase } from '@scouting/application/search-scouting-reports-usecase';
import { ScoutingStore } from '@scouting/presentation/state/scouting-store';

export const SCOUTING_PROVIDERS: Provider[] = [
  { provide: ScoutingRepository, useClass: ScoutingHttpAdapter },
  { provide: PlayerRepository, useClass: PlayerHttpAdapter },
  GetScoutingReportsUsecase,
  GetScoutingReportUsecase,
  CreateScoutingReportUsecase,
  SearchScoutingReportsUsecase,
  GetPlayers,
  ScoutingStore,
];
