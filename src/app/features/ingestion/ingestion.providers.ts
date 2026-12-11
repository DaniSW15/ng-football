import { Provider } from '@angular/core';
import { CompetitionRepository } from '@competitions/domain/competition-repository';
import { CompetitionHttpAdapter } from '@competitions/infrastructure/competition-http-adapter';
import { GetCompetitionsUsecase } from '@competitions/application/get-competitions-usecase';
import { SeasonRepository } from '@seasons/domain/season-repository';
import { SeasonHttpAdapter } from '@seasons/infrastructure/season-http-adapter';
import { GetSeasonsByCompetitionUsecase } from '@seasons/application/get-seasons-by-competition-usecase';
import { MatchRepository } from '@matches/domain/match-repository';
import { MatchHttpAdapter } from '@matches/infrastructure/match-http-adapter';
import { GetMatchesUsecase } from '@matches/application/get-matches-usecase';
import { TeamRepository } from '@teams/domain/team-repository';
import { TeamHttpAdapter } from '@teams/infrastructure/team-http-adapter';
import { GetTeamsUsecase } from '@teams/application/get-teams-usecase';
import { IngestionRepository } from '@ingestion/domain/ingestion-repository';
import { IngestionHttpAdapter } from '@ingestion/infrastructure/ingestion-http-adapter';
import { IngestSeasonFixturesUsecase } from '@ingestion/application/ingest-season-fixtures-usecase';
import { IngestMatchResultUsecase } from '@ingestion/application/ingest-match-result-usecase';
import { GetIngestionJobUsecase } from '@ingestion/application/get-ingestion-job-usecase';
import { GetIngestionJobsUsecase } from '@ingestion/application/get-ingestion-jobs-usecase';
import { IngestionStore } from '@ingestion/presentation/state/ingestion-store';

export const INGESTION_PROVIDERS: Provider[] = [
  { provide: IngestionRepository, useClass: IngestionHttpAdapter },
  { provide: CompetitionRepository, useClass: CompetitionHttpAdapter },
  { provide: SeasonRepository, useClass: SeasonHttpAdapter },
  { provide: MatchRepository, useClass: MatchHttpAdapter },
  { provide: TeamRepository, useClass: TeamHttpAdapter },
  IngestSeasonFixturesUsecase,
  IngestMatchResultUsecase,
  GetIngestionJobUsecase,
  GetIngestionJobsUsecase,
  GetCompetitionsUsecase,
  GetSeasonsByCompetitionUsecase,
  GetMatchesUsecase,
  GetTeamsUsecase,
  IngestionStore,
];
