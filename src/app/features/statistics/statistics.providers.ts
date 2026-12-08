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
import { StatisticsRepository } from '@statistics/domain/statistics-repository';
import { StatisticsHttpAdapter } from '@statistics/infrastructure/statistics-http-adapter';
import { GetStandingsUsecase } from '@statistics/application/get-standings-usecase';
import { GetTeamSeasonStatsUsecase } from '@statistics/application/get-team-season-stats-usecase';
import { StatisticsStore } from '@statistics/presentation/state/statistics-store';

export const STATISTICS_PROVIDERS: Provider[] = [
  { provide: StatisticsRepository, useClass: StatisticsHttpAdapter },
  { provide: CompetitionRepository, useClass: CompetitionHttpAdapter },
  { provide: SeasonRepository, useClass: SeasonHttpAdapter },
  { provide: TeamRepository, useClass: TeamHttpAdapter },
  GetStandingsUsecase,
  GetTeamSeasonStatsUsecase,
  GetCompetitionsUsecase,
  GetSeasonsByCompetitionUsecase,
  GetTeamsUsecase,
  StatisticsStore,
];
