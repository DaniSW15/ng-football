import { Provider } from '@angular/core';
import { PlayerRepository } from '@players/domain/player-repository';
import { PlayerHttpAdapter } from '@players/infrastructure/player-http-adapter';
import { GetPlayers } from '@players/application/get-players';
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
import { AgentRepository } from '@agents/domain/agent-repository';
import { AgentHttpAdapter } from '@agents/infrastructure/agent-http-adapter';
import { GetAgentSessionsUsecase } from '@agents/application/get-agent-sessions-usecase';
import { ReportRepository } from '@reports/domain/report-repository';
import { ReportHttpAdapter } from '@reports/infrastructure/report-http-adapter';
import { GetPlayerReportUsecase } from '@reports/application/get-player-report-usecase';
import { GetMatchReportUsecase } from '@reports/application/get-match-report-usecase';
import { GetAgentSessionReportUsecase } from '@reports/application/get-agent-session-report-usecase';
import { ReportsStore } from '@reports/presentation/state/reports-store';

export const REPORTS_PROVIDERS: Provider[] = [
  { provide: ReportRepository, useClass: ReportHttpAdapter },
  { provide: PlayerRepository, useClass: PlayerHttpAdapter },
  { provide: CompetitionRepository, useClass: CompetitionHttpAdapter },
  { provide: SeasonRepository, useClass: SeasonHttpAdapter },
  { provide: MatchRepository, useClass: MatchHttpAdapter },
  { provide: TeamRepository, useClass: TeamHttpAdapter },
  { provide: AgentRepository, useClass: AgentHttpAdapter },
  GetPlayerReportUsecase,
  GetMatchReportUsecase,
  GetAgentSessionReportUsecase,
  GetPlayers,
  GetCompetitionsUsecase,
  GetSeasonsByCompetitionUsecase,
  GetMatchesUsecase,
  GetTeamsUsecase,
  GetAgentSessionsUsecase,
  ReportsStore,
];
