import { computed, DestroyRef, inject, linkedSignal, Service, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  catchError,
  EMPTY,
  finalize,
  firstValueFrom,
  forkJoin,
  Observable,
  Subject,
  switchMap,
  takeWhile,
  tap,
  timer,
} from 'rxjs';
import { Competition } from '@competitions/domain/competition-model';
import { GetCompetitionsUsecase } from '@competitions/application/get-competitions-usecase';
import { Season } from '@seasons/domain/season-model';
import { GetSeasonsByCompetitionUsecase } from '@seasons/application/get-seasons-by-competition-usecase';
import { Match } from '@matches/domain/match-model';
import { GetMatchesUsecase } from '@matches/application/get-matches-usecase';
import { Team } from '@teams/domain/team.model';
import { GetTeamsUsecase } from '@teams/application/get-teams-usecase';
import {
  IngestionJob,
  IngestMatchResultPayload,
  IngestSeasonFixturesPayload,
} from '@ingestion/domain/ingestion-model';
import { isTerminalIngestionStatus } from '@ingestion/domain/ingestion-labels.utils';
import { IngestSeasonFixturesUsecase } from '@ingestion/application/ingest-season-fixtures-usecase';
import { IngestMatchResultUsecase } from '@ingestion/application/ingest-match-result-usecase';
import { GetIngestionJobUsecase } from '@ingestion/application/get-ingestion-job-usecase';
import { GetIngestionJobsUsecase } from '@ingestion/application/get-ingestion-jobs-usecase';

interface LookupJobRequest {
  readonly jobId: string;
  readonly seq: number;
}

const POLL_INTERVAL_MS = 3000;

/**
 * Signal-based store para pipelines de ingesta (/api/v1/ingestion),
 * historial reciente, inspección por UUID y sondeo automático de jobs activos.
 */
@Service({ autoProvided: false })
export class IngestionStore {
  private readonly getJobsUC = inject(GetIngestionJobsUsecase);
  private readonly getJobUC = inject(GetIngestionJobUsecase);
  private readonly ingestFixturesUC = inject(IngestSeasonFixturesUsecase);
  private readonly ingestMatchResultUC = inject(IngestMatchResultUsecase);
  private readonly getCompetitionsUC = inject(GetCompetitionsUsecase);
  private readonly getSeasonsByCompetitionUC = inject(GetSeasonsByCompetitionUsecase);
  private readonly getMatchesUC = inject(GetMatchesUsecase);
  private readonly getTeamsUC = inject(GetTeamsUsecase);
  private readonly destroyRef = inject(DestroyRef);

  private lookupSeq = 0;
  private readonly pollJobId$ = new Subject<string | null>();

  // --- Catálogo auxiliar opcional para rellenar IDs sin teclear UUIDs ---
  readonly competitions = signal<Competition[]>([]);
  readonly teams = signal<Team[]>([]);
  readonly selectedCompetitionId = signal<string | null>(null);
  readonly referenceLoading = signal(false);
  readonly referenceError = signal<string | null>(null);

  // --- Estado de ejecución, historial y detalle ---
  readonly limit = signal(20);
  readonly mutating = signal(false);
  readonly isPolling = signal(false);
  readonly successMessage = signal<string | null>(null);
  private readonly actionError = signal<string | null>(null);
  private readonly lookupRequest = signal<LookupJobRequest | null>(null);
  private readonly triggeredJob = signal<IngestionJob | null>(null);

  // --- Cascada Competición -> Temporadas -> Partidos ---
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
      if (prevId && seasons.some((season) => season.id === prevId)) {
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
      if (prevId && matches.some((match) => match.id === prevId)) {
        return prevId;
      }
      return matches[0]?.id ?? null;
    },
  });

  readonly teamById = computed(() => new Map(this.teams().map((team) => [team.id, team])));

  // --- Historial de jobs (GET /ingestion/jobs?limit=...) ---
  private readonly jobsResource = rxResource<IngestionJob[], number>({
    params: () => this.limit(),
    stream: ({ params }) => this.getJobsUC.execute(params),
    defaultValue: [],
  });

  readonly jobs = computed(() => (this.jobsResource.hasValue() ? this.jobsResource.value() : []));

  // --- Consulta / Inspección de job individual (GET /ingestion/jobs/{job_id}) ---
  private readonly lookupJobResource = rxResource<
    IngestionJob | null,
    LookupJobRequest | undefined
  >({
    params: () => this.lookupRequest() ?? undefined,
    stream: ({ params }) =>
      this.getJobUC.execute(params.jobId).pipe(
        tap((job) => {
          this.upsertJobInHistory(job);
          this.syncPollingForJob(job);
        }),
      ),
    defaultValue: null,
  });

  readonly selectedJob = computed(() => {
    const manualJob = this.triggeredJob();
    if (manualJob) {
      return manualJob;
    }
    return this.lookupJobResource.hasValue() ? this.lookupJobResource.value() : null;
  });

  readonly isJobsLoading = computed(() => this.jobsResource.isLoading());
  readonly isDetailLoading = computed(() => this.lookupJobResource.isLoading());

  readonly error = computed(() => this.actionError() ?? this.jobsResource.error()?.message ?? null);

  readonly detailError = computed(() => this.lookupJobResource.error()?.message ?? null);

  constructor() {
    this.initPollingPipeline();
  }

  clearFeedback(): void {
    this.actionError.set(null);
    this.successMessage.set(null);
  }

  loadReferenceData(): void {
    this.referenceError.set(null);
    this.referenceLoading.set(true);

    forkJoin({
      competitions: this.getCompetitionsUC.execute(),
      teams: this.getTeamsUC.execute(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ competitions, teams }) => {
          this.competitions.set(competitions);
          this.teams.set(teams);
          if (!this.selectedCompetitionId()) {
            this.selectedCompetitionId.set(competitions[0]?.id ?? null);
          }
          this.referenceLoading.set(false);
        },
        error: (err) => {
          this.referenceLoading.set(false);
          this.referenceError.set(
            err instanceof Error ? err.message : 'No se pudo cargar el catálogo de competiciones.',
          );
        },
      });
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

  setLimit(nextLimit: number): void {
    const normalized = Math.min(100, Math.max(1, Math.trunc(nextLimit)));
    this.clearFeedback();
    if (normalized === this.limit()) {
      this.jobsResource.reload();
      return;
    }
    this.limit.set(normalized);
  }

  refreshJobs(): void {
    this.clearFeedback();
    this.jobsResource.reload();
  }

  loadJob(jobId: string): void {
    const trimmed = jobId.trim();
    if (!trimmed) {
      return;
    }
    this.clearFeedback();
    this.stopPolling();
    this.triggeredJob.set(null);
    this.lookupRequest.set({ jobId: trimmed, seq: ++this.lookupSeq });
  }

  stopPolling(): void {
    this.pollJobId$.next(null);
  }

  triggerSeasonFixtures(
    payload: IngestSeasonFixturesPayload,
  ): Promise<{ kind: string; message: string } | void> {
    return this.executeTrigger(
      this.ingestFixturesUC.execute(payload),
      'Ingesta de calendario lanzada correctamente.',
      'No se pudo ejecutar la ingesta de calendario.',
    );
  }

  triggerMatchResult(
    payload: IngestMatchResultPayload,
  ): Promise<{ kind: string; message: string } | void> {
    return this.executeTrigger(
      this.ingestMatchResultUC.execute(payload),
      'Ingesta de resultado de partido lanzada correctamente.',
      'No se pudo sincronizar el resultado del partido.',
    );
  }

  private async executeTrigger(
    request$: Observable<IngestionJob>,
    defaultSuccessMsg: string,
    defaultErrorMsg: string,
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    this.stopPolling();
    this.mutating.set(true);

    try {
      const job = await firstValueFrom(request$);
      this.lookupRequest.set(null);
      this.triggeredJob.set(job);
      this.upsertJobInHistory(job);
      this.syncPollingForJob(job);
      this.mutating.set(false);
      this.successMessage.set(
        isTerminalIngestionStatus(job.status)
          ? `${defaultSuccessMsg} Estado: ${job.status}.`
          : `${defaultSuccessMsg} Monitoreando progreso automáticamente.`,
      );
      return;
    } catch (err) {
      this.mutating.set(false);
      const message = err instanceof Error ? err.message : defaultErrorMsg;
      this.actionError.set(message);
      return { kind: 'serverError', message };
    }
  }

  private initPollingPipeline(): void {
    this.pollJobId$
      .pipe(
        switchMap((jobId) => {
          if (!jobId) {
            this.isPolling.set(false);
            return EMPTY;
          }
          this.isPolling.set(true);
          return timer(POLL_INTERVAL_MS, POLL_INTERVAL_MS).pipe(
            switchMap(() => this.getJobUC.execute(jobId).pipe(catchError(() => EMPTY))),
            tap((job) => {
              this.syncPolledJob(job);
            }),
            takeWhile((job) => !isTerminalIngestionStatus(job.status), true),
            finalize(() => this.isPolling.set(false)),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  private syncPollingForJob(job: IngestionJob): void {
    if (isTerminalIngestionStatus(job.status)) {
      this.stopPolling();
      return;
    }
    this.pollJobId$.next(job.id);
  }

  private syncPolledJob(job: IngestionJob): void {
    this.upsertJobInHistory(job);
    if (this.triggeredJob()?.id === job.id) {
      this.triggeredJob.set(job);
    }
    if (this.lookupRequest()?.jobId === job.id) {
      this.lookupJobResource.set(job);
    }
  }

  private upsertJobInHistory(job: IngestionJob): void {
    this.jobsResource.update((current) => {
      const idx = current.findIndex((item) => item.id === job.id);
      if (idx >= 0) {
        const next = [...current];
        next[idx] = job;
        return next;
      }
      return [job, ...current].slice(0, this.limit());
    });
  }
}
