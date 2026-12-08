import { computed, inject, linkedSignal, Service, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { Competition } from '@competitions/domain/competition-model';
import { GetCompetitionsUsecase } from '@competitions/application/get-competitions-usecase';
import { Season } from '@seasons/domain/season-model';
import { GetSeasonsByCompetitionUsecase } from '@seasons/application/get-seasons-by-competition-usecase';
import { Team } from '@teams/domain/team.model';
import { GetTeamsUsecase } from '@teams/application/get-teams-usecase';
import {
  StandingRow,
  TeamSeasonStats,
  TeamStatisticsQuery,
} from '@statistics/domain/statistics-model';
import { GetStandingsUsecase } from '@statistics/application/get-standings-usecase';
import { GetTeamSeasonStatsUsecase } from '@statistics/application/get-team-season-stats-usecase';

/**
 * Signal-based store para clasificación y estadísticas de equipos por temporada.
 */
@Service({ autoProvided: false })
export class StatisticsStore {
  private readonly getStandingsUC = inject(GetStandingsUsecase);
  private readonly getTeamSeasonStatsUC = inject(GetTeamSeasonStatsUsecase);
  private readonly getCompetitionsUC = inject(GetCompetitionsUsecase);
  private readonly getSeasonsByCompetitionUC = inject(GetSeasonsByCompetitionUsecase);
  private readonly getTeamsUC = inject(GetTeamsUsecase);

  readonly competitions = signal<Competition[]>([]);
  readonly teams = signal<Team[]>([]);
  readonly selectedCompetitionId = signal<string | null>(null);

  private readonly referenceLoading = signal(false);
  private readonly actionError = signal<string | null>(null);

  // --- Seasons Resource ---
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

  // --- Standings Resource ---
  private readonly standingsResource = rxResource<StandingRow[], string | undefined>({
    params: () => this.selectedSeasonId() ?? undefined,
    stream: ({ params }) => this.getStandingsUC.execute(params),
    defaultValue: [],
  });

  readonly standings = computed(() =>
    this.standingsResource.hasValue() ? this.standingsResource.value() : [],
  );

  private readonly teamSelectionSource = computed(() => {
    const seasonId = this.selectedSeasonId();
    const loading = this.seasonsResource.isLoading() || this.standingsResource.isLoading();
    return {
      seasonId,
      standings: this.standings(),
      teams: this.teams(),
      ready: seasonId !== null && !loading && !this.standingsResource.error(),
    };
  });

  readonly selectedTeamId = linkedSignal({
    source: this.teamSelectionSource,
    computation: ({ seasonId, standings, teams, ready }, previous): string | null => {
      const prevId = previous?.value ?? null;
      if (!ready) {
        return prevId;
      }

      const seasonChanged = previous?.source.seasonId !== seasonId;
      const inStandings = prevId !== null && standings.some((row) => row.teamId === prevId);
      const inTeams = prevId !== null && teams.some((team) => team.id === prevId);

      if (inStandings || (!seasonChanged && inTeams)) {
        return prevId;
      }

      return standings[0]?.teamId ?? teams[0]?.id ?? null;
    },
  });

  // --- Team Season Stats Resource ---
  private readonly teamStatsResource = rxResource<
    TeamSeasonStats | null,
    TeamStatisticsQuery | undefined
  >({
    params: () => {
      const seasonId = this.selectedSeasonId();
      const teamId = this.selectedTeamId();
      if (
        !seasonId ||
        !teamId ||
        this.seasonsResource.isLoading() ||
        this.standingsResource.isLoading() ||
        this.standingsResource.error()
      ) {
        return undefined;
      }
      return { seasonId, teamId };
    },
    stream: ({ params }) => this.getTeamSeasonStatsUC.execute(params.teamId, params.seasonId),
    defaultValue: null,
  });

  readonly teamStats = computed(() =>
    this.teamStatsResource.hasValue() ? this.teamStatsResource.value() : null,
  );

  readonly isLoading = computed(
    () =>
      this.referenceLoading() ||
      this.seasonsResource.isLoading() ||
      this.standingsResource.isLoading(),
  );

  readonly isTeamStatsLoading = computed(() => this.teamStatsResource.isLoading());

  readonly error = computed(
    () =>
      this.actionError() ??
      this.seasonsResource.error()?.message ??
      this.standingsResource.error()?.message ??
      null,
  );

  readonly teamStatsError = computed(() => this.teamStatsResource.error()?.message ?? null);

  readonly teamById = computed(() => new Map(this.teams().map((team) => [team.id, team])));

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

  selectCompetition(competitionId: string): void {
    this.actionError.set(null);
    this.selectedCompetitionId.set(competitionId || null);
  }

  selectSeason(seasonId: string): void {
    this.actionError.set(null);
    this.selectedSeasonId.set(seasonId || null);
  }

  selectTeam(teamId: string): void {
    this.actionError.set(null);
    this.selectedTeamId.set(teamId || null);
  }

  refresh(): void {
    this.actionError.set(null);
    this.standingsResource.reload();
    this.teamStatsResource.reload();
  }
}
