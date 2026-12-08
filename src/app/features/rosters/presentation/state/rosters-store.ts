import { computed, inject, Service, signal } from '@angular/core';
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

export type LoadingState = 'idle' | 'loading' | 'loaded' | 'error';

/**
 * Signal-based store para el Bounded Context de Plantillas (Rosters).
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

  // --- State ---
  readonly competitions = signal<Competition[]>([]);
  readonly seasons = signal<Season[]>([]);
  readonly teams = signal<Team[]>([]);
  readonly players = signal<Player[]>([]);
  readonly selectedCompetitionId = signal<string | null>(null);
  readonly selectedSeasonId = signal<string | null>(null);
  readonly selectedTeamId = signal<string | null>(null);
  readonly memberships = signal<Roster[]>([]);
  readonly loadingState = signal<LoadingState>('idle');
  readonly error = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  // --- Computed ---
  readonly membershipCount = computed(() => this.memberships().length);
  readonly isLoading = computed(() => this.loadingState() === 'loading');
  readonly canQueryRoster = computed(() =>
    Boolean(this.selectedTeamId() && this.selectedSeasonId())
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
    this.error.set(null);
    this.successMessage.set(null);
  }

  loadReferenceData(): void {
    this.error.set(null);

    forkJoin({
      competitions: this.getCompetitionsUC.execute(),
      teams: this.getTeamsUC.execute(),
      players: this.getPlayersUC.execute(),
    }).subscribe({
      next: ({ competitions, teams, players }) => {
        this.competitions.set(competitions);
        this.teams.set(teams);
        this.players.set(players);

        const targetTeamId = this.selectedTeamId() ?? teams[0]?.id ?? null;
        this.selectedTeamId.set(targetTeamId);

        const targetCompId =
          this.selectedCompetitionId() ?? competitions[0]?.id ?? null;
        if (targetCompId) {
          this.loadSeasonsForCompetition(targetCompId);
        } else {
          this.selectedCompetitionId.set(null);
          this.seasons.set([]);
          this.selectedSeasonId.set(null);
          this.memberships.set([]);
        }
      },
      error: (err) => {
        this.error.set(err instanceof Error ? err.message : String(err));
      },
    });
  }

  selectCompetition(competitionId: string): void {
    this.clearFeedback();
    if (!competitionId) {
      this.selectedCompetitionId.set(null);
      this.seasons.set([]);
      this.selectedSeasonId.set(null);
      this.memberships.set([]);
      return;
    }
    this.loadSeasonsForCompetition(competitionId);
  }

  selectSeason(seasonId: string): void {
    this.clearFeedback();
    this.selectedSeasonId.set(seasonId || null);
    this.refreshActiveRoster();
  }

  selectTeam(teamId: string): void {
    this.clearFeedback();
    this.selectedTeamId.set(teamId || null);
    this.refreshActiveRoster();
  }

  loadRoster(teamId: string, seasonId: string): void {
    this.loadingState.set('loading');
    this.error.set(null);

    this.getRosterUC.execute(teamId, seasonId).subscribe({
      next: (memberships) => {
        this.memberships.set(memberships);
        this.loadingState.set('loaded');
      },
      error: (err) => {
        this.error.set(err instanceof Error ? err.message : String(err));
        this.loadingState.set('error');
      },
    });
  }

  async createMembership(
    payload: CreateRosterPayload
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    try {
      const created = await firstValueFrom(this.createRosterUC.execute(payload));
      this.memberships.update((current) => [...current, created]);
      this.successMessage.set('Jugador inscrito en la plantilla correctamente.');
      return;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo inscribir al jugador en la plantilla.';
      this.error.set(message);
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
      this.memberships.update((current) =>
        current.map((item) => (item.id === membershipId ? updated : item))
      );
      this.successMessage.set('Vinculación en plantilla cerrada correctamente.');
      return;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo finalizar la vinculación.';
      this.error.set(message);
      return { kind: 'serverError', message };
    }
  }

  private loadSeasonsForCompetition(competitionId: string): void {
    this.selectedCompetitionId.set(competitionId);
    this.getSeasonsByCompetitionUC.execute(competitionId).subscribe({
      next: (seasons) => {
        this.seasons.set(seasons);
        const currentSeasonValid = seasons.some(
          (s) => s.id === this.selectedSeasonId()
        );
        const targetSeasonId = currentSeasonValid
          ? this.selectedSeasonId()
          : (seasons[0]?.id ?? null);
        this.selectedSeasonId.set(targetSeasonId);
        this.refreshActiveRoster();
      },
      error: (err) => {
        this.seasons.set([]);
        this.selectedSeasonId.set(null);
        this.memberships.set([]);
        this.error.set(err instanceof Error ? err.message : String(err));
      },
    });
  }

  private refreshActiveRoster(): void {
    const teamId = this.selectedTeamId();
    const seasonId = this.selectedSeasonId();
    if (teamId && seasonId) {
      this.loadRoster(teamId, seasonId);
    } else {
      this.memberships.set([]);
    }
  }
}
