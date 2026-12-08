import { Provider } from '@angular/core';
import { CompetitionRepository } from '@competitions/domain/competition-repository';
import { CompetitionHttpAdapter } from '@competitions/infrastructure/competition-http-adapter';
import { GetCompetitionsUsecase } from '@competitions/application/get-competitions-usecase';
import { SeasonRepository } from '@seasons/domain/season-repository';
import { SeasonHttpAdapter } from '@seasons/infrastructure/season-http-adapter';
import { GetSeasonsByCompetitionUsecase } from '@seasons/application/get-seasons-by-competition-usecase';
import { TeamRepository } from '@teams/domain/team-repository';
import { TeamHttpAdapter } from '@teams/infrastructure/team-http-adapter';
import { GetTeamsUsecase } from '@teams/application/get-teams-usecase';
import { PlayerRepository } from '@players/domain/player-repository';
import { PlayerHttpAdapter } from '@players/infrastructure/player-http-adapter';
import { GetPlayers } from '@players/application/get-players';
import { RosterRepository } from '@rosters/domain/roster-repository';
import { RosterHttpAdapter } from '@rosters/infrastructure/roster-http-adapter';
import { GetRoster } from '@rosters/application/get-roster';
import { CreateRoster } from '@rosters/application/create-roster';
import { UpdateRoster } from '@rosters/application/update-roster';
import { RostersStore } from '@rosters/presentation/state/rosters-store';

export const ROSTERS_PROVIDERS: Provider[] = [
  { provide: RosterRepository, useClass: RosterHttpAdapter },
  { provide: CompetitionRepository, useClass: CompetitionHttpAdapter },
  { provide: SeasonRepository, useClass: SeasonHttpAdapter },
  { provide: TeamRepository, useClass: TeamHttpAdapter },
  { provide: PlayerRepository, useClass: PlayerHttpAdapter },
  GetRoster,
  CreateRoster,
  UpdateRoster,
  GetCompetitionsUsecase,
  GetSeasonsByCompetitionUsecase,
  GetTeamsUsecase,
  GetPlayers,
  RostersStore,
];
