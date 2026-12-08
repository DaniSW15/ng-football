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
import { Player } from '@players/domain/player-model';
import { GetPlayers } from '@players/application/get-players';
import {
  CreateRosterPayload,
  Roster,
  UpdateRosterPayload,
} from '@rosters/domain/roster-model';
import { GetRoster } from '@rosters/application/get-roster';
import { CreateRoster } from '@rosters/application/create-roster';
import { UpdateRoster } from '@rosters/application/update-roster';

/**
 * Signal-based store para el Bounded Context de Plantillas (Rosters).
 * Usa `rxResource` y `linkedSignal` (Angular 22) para sincronizar consultas
 * dependientes y cancelar automáticamente peticiones obsoletas.
 */
@Service({ autoProvided: false })
export class RostersStore {
  private readonly getRosterUC = inject(GetRoster);
  private readonly createRosterUC = inject(CreateRoster);
  private readonly updateRosterUC = inject(UpdateRoster);
  private readonly getCompetitionsUC = inject(GetCompetitionsUsecase);
  private readonly getSeasonsByCompetitionUC = inject(
    GetSeasonsByCompetitionUsecase
  );
  private readonly getTeamsUC = inject(GetTeamsUsecase);
  private readonly getPlayersUC = inject(GetPlayers);

  // --- Reference Catalogs & Selection Signals ---
  readonly competitions = signal<Competition[]>([]);
  readonly teams = signal<Team[]>([]);
  readonly players = signal<Player[]>([]);
  readonly selectedCompetitionId = signal<string | null>(null);
  readonly selectedTeamId = signal<string | null>(null);

  private readonly referenceLoading = signal(false);
  private readonly actionError = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  // --- Reactive Seasons Resource (depende de selectedCompetitionId) ---
  private readonly seasonsResource = rxResource<Season[], string | undefined>({
    params: () => this.selectedCompetitionId() ?? undefined,
    stream: ({ params }) => this.getSeasonsByCompetitionUC.execute(params),
    defaultValue: [],
  });

  readonly seasons = computed(() =>
    this.seasonsResource.hasValue() ? this.seasonsResource.value() : []
  );

  // --- Dependent Writable Selection (se recalcula si cambian las temporadas) ---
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

  // --- Reactive Roster Resource (depende de selectedTeamId y selectedSeasonId) ---
  private readonly rosterResource = rxResource<
    Roster[],
    { teamId: string; seasonId: string } | undefined
  >({
    params: () => {
      const teamId = this.selectedTeamId();
      const seasonId = this.selectedSeasonId();
      return teamId && seasonId ? { teamId, seasonId } : undefined;
    },
    stream: ({ params }) =>
      this.getRosterUC.execute(params.teamId, params.seasonId),
    defaultValue: [],
  });

  // --- Public Computed Signals ---
  readonly memberships = computed(() =>
    this.rosterResource.hasValue() ? this.rosterResource.value() : []
  );
  readonly membershipCount = computed(() => this.memberships().length);
  readonly isLoading = computed(
    () =>
      this.referenceLoading() ||
      this.seasonsResource.isLoading() ||
      this.rosterResource.isLoading()
  );
  readonly canQueryRoster = computed(() =>
    Boolean(this.selectedTeamId() && this.selectedSeasonId())
  );
  readonly error = computed(
    () =>
      this.actionError() ??
      this.seasonsResource.error()?.message ??
      this.rosterResource.error()?.message ??
      null
  );
  readonly playerById = computed(
    () => new Map(this.players().map((player) => [player.id, player]))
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
      players: this.getPlayersUC.execute(),
    }).subscribe({
      next: ({ competitions, teams, players }) => {
        this.competitions.set(competitions);
        this.teams.set(teams);
        this.players.set(players);

        if (!this.selectedTeamId()) {
          this.selectedTeamId.set(teams[0]?.id ?? null);
        }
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

  selectCompetition(competitionId: string): void {
    this.clearFeedback();
    this.selectedCompetitionId.set(competitionId || null);
  }

  selectSeason(seasonId: string): void {
    this.clearFeedback();
    this.selectedSeasonId.set(seasonId || null);
  }

  selectTeam(teamId: string): void {
    this.clearFeedback();
    this.selectedTeamId.set(teamId || null);
  }

  reloadRoster(): boolean {
    return this.rosterResource.reload();
  }

  async createMembership(
    payload: CreateRosterPayload
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    try {
      const created = await firstValueFrom(this.createRosterUC.execute(payload));
      this.rosterResource.update((current) => [...current, created]);
      this.successMessage.set('Jugador inscrito en la plantilla correctamente.');
      return;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo inscribir al jugador en la plantilla.';
      this.actionError.set(message);
      return { kind: 'serverError', message };
    }
  }

  async closeMembership(
    membershipId: string,
    payload: UpdateRosterPayload
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    try {
      const updated = await firstValueFrom(
        this.updateRosterUC.execute(membershipId, payload)
      );
      this.rosterResource.update((current) =>
        current.map((item) => (item.id === membershipId ? updated : item))
      );
      this.successMessage.set('Vinculación en plantilla cerrada correctamente.');
      return;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo finalizar la vinculación.';
      this.actionError.set(message);
      return { kind: 'serverError', message };
    }
  }
}
