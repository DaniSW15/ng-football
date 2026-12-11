import { computed, inject, Service, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { Player } from '@players/domain/player-model';
import { GetPlayers } from '@players/application/get-players';
import {
  CreateScoutingReportPayload,
  ScoredScoutingReport,
  ScoutingReport,
  SearchScoutingReportsPayload,
} from '@scouting/domain/scouting-model';
import { GetScoutingReportsUsecase } from '@scouting/application/get-scouting-reports-usecase';
import { GetScoutingReportUsecase } from '@scouting/application/get-scouting-report-usecase';
import { CreateScoutingReportUsecase } from '@scouting/application/create-scouting-report-usecase';
import { SearchScoutingReportsUsecase } from '@scouting/application/search-scouting-reports-usecase';

/**
 * Signal-based store para informes técnicos de scouting y búsqueda semántica RAG.
 */
@Service({ autoProvided: false })
export class ScoutingStore {
  private readonly getReportsUC = inject(GetScoutingReportsUsecase);
  private readonly getReportUC = inject(GetScoutingReportUsecase);
  private readonly createReportUC = inject(CreateScoutingReportUsecase);
  private readonly searchReportsUC = inject(SearchScoutingReportsUsecase);
  private readonly getPlayersUC = inject(GetPlayers);

  readonly players = signal<Player[]>([]);
  readonly limit = signal(50);
  readonly searchQuery = signal<SearchScoutingReportsPayload | null>(null);
  readonly selectedReportId = signal<string | null>(null);

  readonly mutating = signal(false);
  private readonly actionError = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  // --- Recent Reports Resource ---
  private readonly reportsResource = rxResource<ScoutingReport[], number>({
    params: () => this.limit(),
    stream: ({ params }) => this.getReportsUC.execute(params),
    defaultValue: [],
  });

  // --- Semantic Search Resource ---
  private readonly searchResource = rxResource<
    ScoredScoutingReport[],
    SearchScoutingReportsPayload | undefined
  >({
    params: () => this.searchQuery() ?? undefined,
    stream: ({ params }) => this.searchReportsUC.execute(params),
    defaultValue: [],
  });

  // --- Single Report Detail Resource ---
  private readonly reportDetailResource = rxResource<ScoutingReport | null, string | undefined>({
    params: () => this.selectedReportId() ?? undefined,
    stream: ({ params }) => this.getReportUC.execute(params),
    defaultValue: null,
  });

  readonly reports = computed(() =>
    this.reportsResource.hasValue() ? this.reportsResource.value() : [],
  );

  readonly searchResults = computed(() =>
    this.searchResource.hasValue() ? this.searchResource.value() : [],
  );

  readonly isSearchActive = computed(() => this.searchQuery() !== null);

  readonly selectedReport = computed(() =>
    this.reportDetailResource.hasValue() ? this.reportDetailResource.value() : null,
  );

  readonly isLoading = computed(() => this.reportsResource.isLoading());
  readonly isSearching = computed(() => this.searchResource.isLoading());
  readonly isDetailLoading = computed(() => this.reportDetailResource.isLoading());

  readonly error = computed(
    () =>
      this.actionError() ??
      this.reportsResource.error()?.message ??
      this.searchResource.error()?.message ??
      null,
  );

  readonly detailError = computed(
    () => this.actionError() ?? this.reportDetailResource.error()?.message ?? null,
  );

  readonly playerById = computed(
    () => new Map(this.players().map((player) => [player.id, player])),
  );

  clearFeedback(): void {
    this.actionError.set(null);
    this.successMessage.set(null);
  }

  loadReferencePlayers(): void {
    if (this.players().length > 0) {
      return;
    }
    this.getPlayersUC.execute().subscribe({
      next: (players) => this.players.set(players),
      error: () => {},
    });
  }

  loadReportDetail(reportId: string): void {
    this.clearFeedback();
    this.selectedReportId.set(reportId);
    this.loadReferencePlayers();
  }

  setLimit(limit: number): void {
    this.clearFeedback();
    this.limit.set(limit);
  }

  searchReports(payload: SearchScoutingReportsPayload): void {
    this.clearFeedback();
    this.searchQuery.set({ ...payload });
  }

  clearSearch(): void {
    this.clearFeedback();
    this.searchQuery.set(null);
  }

  async createReport(
    payload: CreateScoutingReportPayload,
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    this.mutating.set(true);
    try {
      const created = await firstValueFrom(this.createReportUC.execute(payload));
      this.reportsResource.update((current) => [created, ...current]);
      this.mutating.set(false);
      this.successMessage.set('Informe de scouting creado e indexado con embeddings vectoriales.');
      return;
    } catch (err) {
      this.mutating.set(false);
      const message =
        err instanceof Error ? err.message : 'No se pudo crear el informe de scouting.';
      this.actionError.set(message);
      return { kind: 'serverError', message };
    }
  }
}
