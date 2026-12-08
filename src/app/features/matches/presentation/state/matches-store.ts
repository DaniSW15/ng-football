import {
  computed,
  inject,
  linkedSignal,
  Service,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { firstValueFrom, forkJoin } from 'rxjs';
import { Competition } from '@competitions/domain/competition-model';
import { GetCompetitionsUsecase } from '@competitions/application/get-competitions-usecase';
import { Season } from '@seasons/domain/season-model';
import { GetSeasonsByCompetitionUsecase } from '@seasons/application/get-seasons-by-competition-usecase';
import { Team } from '@teams/domain/team.model';
import { GetTeamsUsecase } from '@teams/application/get-teams-usecase';
import {
  FinishMatchPayload,
  ListMatchesFilters,
  Match,
  MatchStatus,
  RescheduleMatchPayload,
  ScheduleMatchPayload,
  UpdateMatchScorePayload,
} from '@matches/domain/match-model';
import { GetMatchesUsecase } from '@matches/application/get-matches-usecase';
import { GetMatchUsecase } from '@matches/application/get-match-usecase';
import { ScheduleMatchUsecase } from '@matches/application/schedule-match-usecase';
import { RescheduleMatchUsecase } from '@matches/application/reschedule-match-usecase';
import { StartMatchUsecase } from '@matches/application/start-match-usecase';
import { UpdateMatchScoreUsecase } from '@matches/application/update-match-score-usecase';
import { FinishMatchUsecase } from '@matches/application/finish-match-usecase';
import { MatchLiveEvent } from '@match-events/domain/match-event-model';

/**
 * Signal-based store para el Bounded Context de Partidos (Matches).
 * Usa `rxResource` y `linkedSignal` (Angular 22) para sincronizar temporadas,
 * filtros y detalle de partido con cancelación automática.
 */
@Service({ autoProvided: false })
export class MatchesStore {
  private readonly getMatchesUC = inject(GetMatchesUsecase);
  private readonly getMatchUC = inject(GetMatchUsecase);
  private readonly scheduleMatchUC = inject(ScheduleMatchUsecase);
  private readonly rescheduleMatchUC = inject(RescheduleMatchUsecase);
  private readonly startMatchUC = inject(StartMatchUsecase);
  private readonly updateScoreUC = inject(UpdateMatchScoreUsecase);
  private readonly finishMatchUC = inject(FinishMatchUsecase);
  private readonly getCompetitionsUC = inject(GetCompetitionsUsecase);
  private readonly getSeasonsByCompetitionUC = inject(
    GetSeasonsByCompetitionUsecase
  );
  private readonly getTeamsUC = inject(GetTeamsUsecase);

  // --- Reference Catalogs & Filter Signals ---
  readonly competitions = signal<Competition[]>([]);
  readonly teams = signal<Team[]>([]);
  readonly selectedCompetitionId = signal<string | null>(null);
  readonly statusFilter = signal<'' | MatchStatus>('');
  readonly matchdayFilter = signal<number | null>(null);
  readonly selectedMatchId = signal<string | null>(null);

  private readonly referenceLoading = signal(false);
  readonly mutating = signal(false);
  private readonly actionError = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  // --- Seasons Resource ---
  private readonly seasonsResource = rxResource<Season[], string | undefined>({
    params: () => this.selectedCompetitionId() ?? undefined,
    stream: ({ params }) => this.getSeasonsByCompetitionUC.execute(params),
    defaultValue: [],
  });

  readonly seasons = computed(() =>
    this.seasonsResource.hasValue() ? this.seasonsResource.value() : []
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

  // --- Matches List Resource ---
  private readonly matchesResource = rxResource<
    Match[],
    ListMatchesFilters | undefined
  >({
    params: () => {
      const seasonId = this.selectedSeasonId();
      if (!seasonId) {
        return undefined;
      }
      return {
        seasonId,
        status: this.statusFilter() || null,
        matchday: this.matchdayFilter(),
      };
    },
    stream: ({ params }) => this.getMatchesUC.execute(params),
    defaultValue: [],
  });

  // --- Match Detail Resource ---
  private readonly matchDetailResource = rxResource<
    Match | null,
    string | undefined
  >({
    params: () => this.selectedMatchId() ?? undefined,
    stream: ({ params }) => this.getMatchUC.execute(params),
    defaultValue: null,
  });

  // --- Public Computed Signals ---
  readonly matches = computed(() =>
    this.matchesResource.hasValue() ? this.matchesResource.value() : []
  );
  readonly matchCount = computed(() => this.matches().length);
  readonly selectedMatch = computed(() =>
    this.matchDetailResource.hasValue() ? this.matchDetailResource.value() : null
  );
  readonly isLoading = computed(
    () =>
      this.referenceLoading() ||
      this.seasonsResource.isLoading() ||
      this.matchesResource.isLoading()
  );
  readonly isDetailLoading = computed(
    () => this.referenceLoading() || this.matchDetailResource.isLoading()
  );
  readonly error = computed(
    () =>
      this.actionError() ??
      this.seasonsResource.error()?.message ??
      this.matchesResource.error()?.message ??
      this.matchDetailResource.error()?.message ??
      null
  );
  readonly teamById = computed(
    () => new Map(this.teams().map((team) => [team.id, team]))
  );
  readonly seasonById = computed(
    () => new Map(this.seasons().map((season) => [season.id, season]))
  );

  clearFeedback(): void {
    this.actionError.set(null);
    this.successMessage.set(null);
  }

  loadReferenceData(): void {
    this.actionError.set(null);
    this.referenceLoading.set(true);

    forkJoin({
      competitions: this.getCompetitionsUC.execute(),
      teams: this.getTeamsUC.execute(),
    }).subscribe({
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
        this.actionError.set(err instanceof Error ? err.message : String(err));
      },
    });
  }

  loadMatchDetail(matchId: string): void {
    this.clearFeedback();
    this.selectedMatchId.set(matchId);
    if (this.teams().length === 0) {
      this.getTeamsUC.execute().subscribe({
        next: (teams) => this.teams.set(teams),
        error: () => {},
      });
    }
  }

  selectCompetition(competitionId: string): void {
    this.clearFeedback();
    this.selectedCompetitionId.set(competitionId || null);
  }

  selectSeason(seasonId: string): void {
    this.clearFeedback();
    this.selectedSeasonId.set(seasonId || null);
  }

  setFilters(status: '' | MatchStatus, matchday: number | null): void {
    this.clearFeedback();
    this.statusFilter.set(status);
    this.matchdayFilter.set(matchday);
  }

  async scheduleMatch(
    payload: ScheduleMatchPayload
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    this.mutating.set(true);
    try {
      const created = await firstValueFrom(
        this.scheduleMatchUC.execute(payload)
      );
      this.matchesResource.update((current) => [...current, created]);
      this.mutating.set(false);
      this.successMessage.set('Partido programado correctamente.');
      return;
    } catch (err) {
      this.mutating.set(false);
      const message =
        err instanceof Error ? err.message : 'No se pudo programar el partido.';
      this.actionError.set(message);
      return { kind: 'serverError', message };
    }
  }

  async rescheduleMatch(
    matchId: string,
    payload: RescheduleMatchPayload
  ): Promise<{ kind: string; message: string } | void> {
    return this.runMatchMutation(
      () => firstValueFrom(this.rescheduleMatchUC.execute(matchId, payload)),
      'Partido reprogramado correctamente.',
      'No se pudo reprogramar el partido.'
    );
  }

  async startMatch(
    matchId: string
  ): Promise<{ kind: string; message: string } | void> {
    return this.runMatchMutation(
      () => firstValueFrom(this.startMatchUC.execute(matchId)),
      'Partido iniciado en vivo (0 - 0).',
      'No se pudo iniciar el partido.'
    );
  }

  async updateScore(
    matchId: string,
    payload: UpdateMatchScorePayload
  ): Promise<{ kind: string; message: string } | void> {
    return this.runMatchMutation(
      () => firstValueFrom(this.updateScoreUC.execute(matchId, payload)),
      'Marcador actualizado correctamente.',
      'No se pudo actualizar el marcador.'
    );
  }

  async finishMatch(
    matchId: string,
    payload: FinishMatchPayload
  ): Promise<{ kind: string; message: string } | void> {
    return this.runMatchMutation(
      () => firstValueFrom(this.finishMatchUC.execute(matchId, payload)),
      'Partido finalizado correctamente.',
      'No se pudo finalizar el partido.'
    );
  }

  private async runMatchMutation(
    request: () => Promise<Match>,
    successMsg: string,
    fallbackErr: string
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    this.mutating.set(true);
    try {
      const updated = await request();
      this.syncUpdatedMatch(updated);
      this.mutating.set(false);
      this.successMessage.set(successMsg);
      return;
    } catch (err) {
      this.mutating.set(false);
      const message = err instanceof Error ? err.message : fallbackErr;
      this.actionError.set(message);
      return { kind: 'serverError', message };
    }
  }

  private syncUpdatedMatch(updated: Match): void {
    this.patchMatch(updated.id, () => updated);
  }

  applyLiveEvent(event: MatchLiveEvent): void {
    switch (event.kind) {
      case 'match_started':
        this.patchMatch(event.matchId, (match) => ({
          ...match,
          status: 'live',
          score: match.score ?? { home: 0, away: 0 },
        }));
        break;
      case 'match_score_updated':
        this.patchMatch(event.matchId, (match) => ({
          ...match,
          score: { home: event.homeScore, away: event.awayScore },
        }));
        break;
      case 'match_finished':
        this.patchMatch(event.matchId, (match) => ({
          ...match,
          status: 'finished',
          score:
            event.homeScore !== null && event.awayScore !== null
              ? { home: event.homeScore, away: event.awayScore }
              : match.score,
        }));
        break;
    }
  }

  private patchMatch(matchId: string, updater: (match: Match) => Match): void {
    this.matchesResource.update((current) =>
      current.map((item) => (item.id === matchId ? updater(item) : item))
    );
    if (this.matchDetailResource.hasValue()) {
      const current = this.matchDetailResource.value();
      if (current?.id === matchId) {
        this.matchDetailResource.set(updater(current));
      }
    }
  }
}
