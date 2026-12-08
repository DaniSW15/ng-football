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
import { MatchRepository } from '@matches/domain/match-repository';
import { MatchHttpAdapter } from '@matches/infrastructure/match-http-adapter';
import { GetMatchesUsecase } from '@matches/application/get-matches-usecase';
import { GetMatchUsecase } from '@matches/application/get-match-usecase';
import { ScheduleMatchUsecase } from '@matches/application/schedule-match-usecase';
import { RescheduleMatchUsecase } from '@matches/application/reschedule-match-usecase';
import { StartMatchUsecase } from '@matches/application/start-match-usecase';
import { UpdateMatchScoreUsecase } from '@matches/application/update-match-score-usecase';
import { FinishMatchUsecase } from '@matches/application/finish-match-usecase';
import { MatchesStore } from '@matches/presentation/state/matches-store';
import { MATCH_EVENTS_PROVIDERS } from '@match-events/match-events.providers';

export const MATCHES_PROVIDERS: Provider[] = [
  { provide: MatchRepository, useClass: MatchHttpAdapter },
  { provide: CompetitionRepository, useClass: CompetitionHttpAdapter },
  { provide: SeasonRepository, useClass: SeasonHttpAdapter },
  { provide: TeamRepository, useClass: TeamHttpAdapter },
  GetMatchesUsecase,
  GetMatchUsecase,
  ScheduleMatchUsecase,
  RescheduleMatchUsecase,
  StartMatchUsecase,
  UpdateMatchScoreUsecase,
  FinishMatchUsecase,
  GetCompetitionsUsecase,
  GetSeasonsByCompetitionUsecase,
  GetTeamsUsecase,
  MatchesStore,
  ...MATCH_EVENTS_PROVIDERS,
];
