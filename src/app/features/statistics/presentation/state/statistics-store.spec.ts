import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { GetCompetitionsUsecase } from '@competitions/application/get-competitions-usecase';
import { GetSeasonsByCompetitionUsecase } from '@seasons/application/get-seasons-by-competition-usecase';
import { GetTeamsUsecase } from '@teams/application/get-teams-usecase';
import { GetStandingsUsecase } from '@statistics/application/get-standings-usecase';
import { GetTeamSeasonStatsUsecase } from '@statistics/application/get-team-season-stats-usecase';
import { StatisticsStore } from './statistics-store';

describe('StatisticsStore', () => {
  const competition = {
    id: 'comp-1',
    name: 'Liga 1',
    competitionType: 'league' as const,
    scope: 'domestic' as const,
    countryCode: 'ES',
    createdAt: '2026-01-01T00:00:00Z',
  };

  const season = {
    id: 'season-1',
    competitionId: 'comp-1',
    name: '2026/27',
    startDate: '2026-08-01',
    endDate: '2027-05-30',
    status: 'active' as const,
    createdAt: '2026-01-01T00:00:00Z',
  };

  const teams = [
    { id: 'team-1', name: 'Real Madrid', createdAt: '2026-01-01T00:00:00Z' },
    { id: 'team-2', name: 'FC Barcelona', createdAt: '2026-01-01T00:00:00Z' },
  ];

  const standings = [
    {
      position: 1,
      teamId: 'team-1',
      played: 10,
      won: 8,
      drawn: 1,
      lost: 1,
      goalsFor: 24,
      goalsAgainst: 7,
      goalDifference: 17,
      points: 25,
    },
    {
      position: 2,
      teamId: 'team-2',
      played: 10,
      won: 7,
      drawn: 2,
      lost: 1,
      goalsFor: 20,
      goalsAgainst: 8,
      goalDifference: 12,
      points: 23,
    },
  ];

  const teamStats = {
    teamId: 'team-1',
    seasonId: 'season-1',
    matchesPlayed: 10,
    wins: 8,
    draws: 1,
    losses: 1,
    goalsScored: 24,
    goalsConceded: 7,
    goalDifference: 17,
    points: 25,
    cleanSheets: 5,
    winRatePercentage: 80.0,
    averageGoalsScored: 2.4,
    averageGoalsConceded: 0.7,
  };

  let store: StatisticsStore;
  let getStandingsSpy: ReturnType<typeof vi.fn>;
  let getTeamStatsSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    getStandingsSpy = vi.fn().mockReturnValue(of(standings));
    getTeamStatsSpy = vi.fn().mockImplementation((teamId: string) =>
      of({
        ...teamStats,
        teamId,
        points: teamId === 'team-2' ? 23 : 25,
      }),
    );

    TestBed.configureTestingModule({
      providers: [
        StatisticsStore,
        {
          provide: GetCompetitionsUsecase,
          useValue: { execute: () => of([competition]) },
        },
        {
          provide: GetTeamsUsecase,
          useValue: { execute: () => of(teams) },
        },
        {
          provide: GetSeasonsByCompetitionUsecase,
          useValue: { execute: () => of([season]) },
        },
        {
          provide: GetStandingsUsecase,
          useValue: { execute: getStandingsSpy },
        },
        {
          provide: GetTeamSeasonStatsUsecase,
          useValue: { execute: getTeamStatsSpy },
        },
      ],
    });

    store = TestBed.inject(StatisticsStore);
  });

  it('should cascade competition -> season -> standings -> team stats automatically', () => {
    store.loadReferenceData();
    TestBed.tick();
    TestBed.tick();

    expect(store.selectedCompetitionId()).toBe('comp-1');
    expect(store.selectedSeasonId()).toBe('season-1');
    expect(store.standings()).toEqual(standings);
    expect(store.selectedTeamId()).toBe('team-1');
    expect(store.teamStats()?.points).toBe(25);
  });

  it('should update teamStats when selecting another team', () => {
    store.loadReferenceData();
    TestBed.tick();
    TestBed.tick();

    store.selectTeam('team-2');
    TestBed.tick();

    expect(getTeamStatsSpy).toHaveBeenCalledWith('team-2', 'season-1');
    expect(store.teamStats()?.points).toBe(23);
  });

  it('should expose teamStatsError separately when team stats request fails', () => {
    getTeamStatsSpy.mockReturnValue(
      throwError(() => new Error('No hay estadísticas para ese equipo')),
    );

    store.loadReferenceData();
    TestBed.tick();
    TestBed.tick();

    expect(store.error()).toBeNull();
    expect(store.teamStatsError()).toBe('No hay estadísticas para ese equipo');
    expect(store.teamStats()).toBeNull();
  });

  it('should reload standings and team stats on refresh()', () => {
    store.loadReferenceData();
    TestBed.tick();
    TestBed.tick();

    const standingsCallsBefore = getStandingsSpy.mock.calls.length;
    const statsCallsBefore = getTeamStatsSpy.mock.calls.length;

    store.refresh();
    TestBed.tick();

    expect(getStandingsSpy.mock.calls.length).toBeGreaterThan(standingsCallsBefore);
    expect(getTeamStatsSpy.mock.calls.length).toBeGreaterThan(statsCallsBefore);
  });

  it('should wait for async standings and pick the standings leader instead of teams[0]', async () => {
    const standingsSubject$ = new Subject<typeof standings>();
    getStandingsSpy.mockReturnValue(standingsSubject$.asObservable());

    store.teams.set([
      { id: 'team-unrelated', name: 'Arsenal', createdAt: '2026-01-01T00:00:00Z' },
      ...teams,
    ]);
    store.competitions.set([competition]);
    store.selectedCompetitionId.set('comp-1');
    TestBed.tick();
    TestBed.tick();

    // Still loading standings -> must not request stats for team-unrelated
    expect(store.selectedTeamId()).toBeNull();
    expect(getTeamStatsSpy).not.toHaveBeenCalled();

    standingsSubject$.next(standings);
    standingsSubject$.complete();
    await Promise.resolve();
    TestBed.tick();
    TestBed.tick();

    expect(store.selectedTeamId()).toBe('team-1');
    expect(getTeamStatsSpy).toHaveBeenCalledWith('team-1', 'season-1');
  });

  it('should preserve manually selected team on refresh even if absent from standings', () => {
    store.teams.set([
      ...teams,
      { id: 'team-3', name: 'Sevilla', createdAt: '2026-01-01T00:00:00Z' },
    ]);
    store.competitions.set([competition]);
    store.selectedCompetitionId.set('comp-1');
    TestBed.tick();
    TestBed.tick();

    store.selectTeam('team-3');
    TestBed.tick();
    expect(store.selectedTeamId()).toBe('team-3');

    store.refresh();
    TestBed.tick();
    TestBed.tick();
    expect(store.selectedTeamId()).toBe('team-3');
  });
});
