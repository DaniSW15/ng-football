import { computed, DestroyRef, inject, linkedSignal, Service, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, map, Observable, of } from 'rxjs';
import { AgentSession } from '@agents/domain/agent-model';
import { GetAgentSessionsUsecase } from '@agents/application/get-agent-sessions-usecase';
import { Competition } from '@competitions/domain/competition-model';
import { GetCompetitionsUsecase } from '@competitions/application/get-competitions-usecase';
import { Match } from '@matches/domain/match-model';
import { GetMatchesUsecase } from '@matches/application/get-matches-usecase';
import { Player } from '@players/domain/player-model';
import { GetPlayers } from '@players/application/get-players';
import { Season } from '@seasons/domain/season-model';
import { GetSeasonsByCompetitionUsecase } from '@seasons/application/get-seasons-by-competition-usecase';
import { Team } from '@teams/domain/team.model';
import { GetTeamsUsecase } from '@teams/application/get-teams-usecase';
import {
  GeneratedReport,
  ReportFormat,
  ReportQuery,
  ReportSubjectType,
} from '@reports/domain/report-model';
import { tryParseReportJson } from '@reports/domain/report-labels.utils';
import { GetPlayerReportUsecase } from '@reports/application/get-player-report-usecase';
import { GetMatchReportUsecase } from '@reports/application/get-match-report-usecase';
import { GetAgentSessionReportUsecase } from '@reports/application/get-agent-session-report-usecase';

interface ReportResourceParams extends ReportQuery {
  readonly seq: number;
}

/**
 * Signal-based store para generación, negociación de formato y previsualización
 * de dossiers ejecutivos (/api/v1/reports).
 */
@Service({ autoProvided: false })
export class ReportsStore {
  private readonly getPlayerReportUC = inject(GetPlayerReportUsecase);
  private readonly getMatchReportUC = inject(GetMatchReportUsecase);
  private readonly getAgentSessionReportUC = inject(GetAgentSessionReportUsecase);
  private readonly getPlayersUC = inject(GetPlayers);
  private readonly getCompetitionsUC = inject(GetCompetitionsUsecase);
  private readonly getSeasonsByCompetitionUC = inject(GetSeasonsByCompetitionUsecase);
  private readonly getMatchesUC = inject(GetMatchesUsecase);
  private readonly getTeamsUC = inject(GetTeamsUsecase);
  private readonly getAgentSessionsUC = inject(GetAgentSessionsUsecase);
  private readonly destroyRef = inject(DestroyRef);

  private querySeq = 0;

  // --- Catálogos auxiliares ---
  readonly players = signal<Player[]>([]);
  readonly competitions = signal<Competition[]>([]);
  readonly teams = signal<Team[]>([]);
  readonly agentSessions = signal<AgentSession[]>([]);
  readonly selectedCompetitionId = signal<string | null>(null);
  readonly referenceLoading = signal(false);
  readonly referenceWarning = signal<string | null>(null);

  // --- Estado de selección de informe y formato ---
  readonly selectedSubjectType = signal<ReportSubjectType>('player');
  readonly selectedFormat = signal<ReportFormat>('markdown');
  private readonly reportQuery = signal<ReportResourceParams | null>(null);

  readonly selectedPlayerId = linkedSignal<Player[], string | null>({
    source: this.players,
    computation: (players, previous) => {
      const prevId = previous?.value ?? null;
      if (prevId && players.some((p) => p.id === prevId)) {
        return prevId;
      }
      return players[0]?.id ?? null;
    },
  });

  readonly selectedSessionId = linkedSignal<AgentSession[], string | null>({
    source: this.agentSessions,
    computation: (sessions, previous) => {
      const prevId = previous?.value ?? null;
      if (prevId && sessions.some((s) => s.id === prevId)) {
        return prevId;
      }
      return sessions[0]?.id ?? null;
    },
  });

  // --- Cascada Competición -> Temporada -> Partidos ---
  private readonly seasonsResource = rxResource<Season[], string | undefined>({
    params: () => this.selectedCompetitionId() ?? undefined,
    stream: ({ params }) => this.getSeasonsByCompetitionUC.execute(params),
    defaultValue: [],
  });

  readonly seasons = computed(() =>
    this.seasonsResource.hasValue() ? this.seasonsResource.value() : [],
  );

  readonly selectedSeasonId = linkedSignal<Season[], string | null>({
    source: this.seasons,
    computation: (seasons, previous) => {
      const prevId = previous?.value ?? null;
      if (prevId && seasons.some((s) => s.id === prevId)) {
        return prevId;
      }
      return seasons[0]?.id ?? null;
    },
  });

  private readonly matchesResource = rxResource<Match[], string | undefined>({
    params: () => {
      const seasonId = this.selectedSeasonId();
      if (!seasonId || this.seasonsResource.isLoading()) {
        return undefined;
      }
      return seasonId;
    },
    stream: ({ params }) =>
      this.getMatchesUC.execute({ seasonId: params, status: null, matchday: null }),
    defaultValue: [],
  });

  readonly matches = computed(() =>
    this.matchesResource.hasValue() ? this.matchesResource.value() : [],
  );

  readonly selectedMatchId = linkedSignal<Match[], string | null>({
    source: this.matches,
    computation: (matches, previous) => {
      const prevId = previous?.value ?? null;
      if (prevId && matches.some((m) => m.id === prevId)) {
        return prevId;
      }
      return matches[0]?.id ?? null;
    },
  });

  readonly teamById = computed(() => new Map(this.teams().map((team) => [team.id, team])));

  readonly activeCatalogTargetId = computed(() => {
    switch (this.selectedSubjectType()) {
      case 'player':
        return this.selectedPlayerId();
      case 'match':
        return this.selectedMatchId();
      case 'agent_session':
        return this.selectedSessionId();
    }
  });

  // --- Recurso principal del Dossier (cancela peticiones obsoletas automáticamente) ---
  private readonly reportResource = rxResource<
    GeneratedReport | null,
    ReportResourceParams | undefined
  >({
    params: () => this.reportQuery() ?? undefined,
    stream: ({ params }) =>
      this.fetchReportBySubject(params).pipe(
        map((rawContent) => ({
          subjectType: params.subjectType,
          targetId: params.targetId,
          format: params.format,
          rawContent,
          parsedJson: params.format === 'json' ? tryParseReportJson(rawContent) : null,
          generatedAt: new Date().toISOString(),
        })),
      ),
    defaultValue: null,
  });

  readonly report = computed(() =>
    this.reportResource.hasValue() ? this.reportResource.value() : null,
  );
  readonly isGenerating = computed(() => this.reportResource.isLoading());
  readonly error = computed(() => this.reportResource.error()?.message ?? null);

  loadReferenceData(): void {
    this.referenceWarning.set(null);
    this.referenceLoading.set(true);

    let failedCalls = 0;
    const withFallback = <T>(obs$: Observable<T>, fallback: T): Observable<T> =>
      obs$.pipe(
        catchError(() => {
          failedCalls += 1;
          return of(fallback);
        }),
      );

    forkJoin({
      players: withFallback(this.getPlayersUC.execute(), []),
      competitions: withFallback(this.getCompetitionsUC.execute(), []),
      teams: withFallback(this.getTeamsUC.execute(), []),
      agentSessions: withFallback(this.getAgentSessionsUC.execute(), []),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ players, competitions, teams, agentSessions }) => {
          this.players.set(players);
          this.competitions.set(competitions);
          this.teams.set(teams);
          this.agentSessions.set(agentSessions);
          if (!this.selectedCompetitionId()) {
            this.selectedCompetitionId.set(competitions[0]?.id ?? null);
          }
          if (failedCalls > 0) {
            this.referenceWarning.set(
              'Algunos catálogos auxiliares no cargaron; puedes pegar cualquier UUID manualmente.',
            );
          }
          this.referenceLoading.set(false);
        },
        error: () => {
          this.referenceLoading.set(false);
          this.referenceWarning.set(
            'No se pudo cargar el catálogo auxiliar; puedes introducir UUIDs manualmente.',
          );
        },
      });
  }

  selectSubjectType(subjectType: ReportSubjectType): void {
    this.selectedSubjectType.set(subjectType);
  }

  selectFormat(format: ReportFormat): void {
    this.selectedFormat.set(format);
    const current = this.reportQuery();
    if (current && current.format !== format) {
      this.reportQuery.set({
        ...current,
        format,
        seq: ++this.querySeq,
      });
    }
  }

  selectPlayer(playerId: string): void {
    this.selectedPlayerId.set(playerId || null);
  }

  selectCompetition(competitionId: string): void {
    this.selectedCompetitionId.set(competitionId || null);
  }

  selectSeason(seasonId: string): void {
    this.selectedSeasonId.set(seasonId || null);
  }

  selectMatch(matchId: string): void {
    this.selectedMatchId.set(matchId || null);
  }

  selectSession(sessionId: string): void {
    this.selectedSessionId.set(sessionId || null);
  }

  generateReport(query: ReportQuery): void {
    const trimmedTargetId = query.targetId.trim();
    if (!trimmedTargetId) {
      return;
    }
    this.selectedSubjectType.set(query.subjectType);
    this.selectedFormat.set(query.format);
    this.reportQuery.set({
      subjectType: query.subjectType,
      targetId: trimmedTargetId,
      format: query.format,
      seq: ++this.querySeq,
    });
  }

  clearReport(): void {
    this.reportQuery.set(null);
  }

  private fetchReportBySubject(query: ReportQuery): Observable<string> {
    switch (query.subjectType) {
      case 'player':
        return this.getPlayerReportUC.execute(query.targetId, query.format);
      case 'match':
        return this.getMatchReportUC.execute(query.targetId, query.format);
      case 'agent_session':
        return this.getAgentSessionReportUC.execute(query.targetId, query.format);
    }
  }
}
