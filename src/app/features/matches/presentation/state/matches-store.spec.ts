import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { GetCompetitionsUsecase } from '@competitions/application/get-competitions-usecase';
import { GetSeasonsByCompetitionUsecase } from '@seasons/application/get-seasons-by-competition-usecase';
import { GetTeamsUsecase } from '@teams/application/get-teams-usecase';
import { MatchesStore } from './matches-store';
import { GetMatchesUsecase } from '@matches/application/get-matches-usecase';
import { GetMatchUsecase } from '@matches/application/get-match-usecase';
import { ScheduleMatchUsecase } from '@matches/application/schedule-match-usecase';
import { RescheduleMatchUsecase } from '@matches/application/reschedule-match-usecase';
import { StartMatchUsecase } from '@matches/application/start-match-usecase';
import { UpdateMatchScoreUsecase } from '@matches/application/update-match-score-usecase';
import { FinishMatchUsecase } from '@matches/application/finish-match-usecase';
import { Match } from '@matches/domain/match-model';

describe('MatchesStore', () => {
  let store: MatchesStore;
  let getMatchesSpy: ReturnType<typeof vi.fn>;
  let startMatchSpy: ReturnType<typeof vi.fn>;
  let updateScoreSpy: ReturnType<typeof vi.fn>;

  const mockMatch: Match = {
    id: '80211a0a-b3f6-4ed7-abb3-60cf5e184e61',
    seasonId: 'a7d846ec-314c-480f-9101-9b270efc89b1',
    homeTeamId: '11111111-1111-1111-1111-111111111111',
    awayTeamId: '55555555-5555-5555-5555-555555555555',
    kickoffAt: '2026-11-28T20:00:00Z',
    status: 'scheduled',
    matchday: 14,
    score: null,
    version: 1,
    createdAt: '2026-11-25T01:00:00Z',
    updatedAt: '2026-11-25T01:00:00Z',
  };

  beforeEach(() => {
    getMatchesSpy = vi.fn(() => of([mockMatch]));
    startMatchSpy = vi.fn(() =>
      of({
        ...mockMatch,
        status: 'live' as const,
        score: { home: 0, away: 0 },
        version: 2,
      }),
    );
    updateScoreSpy = vi.fn(() =>
      of({
        ...mockMatch,
        status: 'live' as const,
        score: { home: 2, away: 1 },
        version: 3,
      }),
    );

    TestBed.configureTestingModule({
      providers: [
        MatchesStore,
        { provide: GetMatchesUsecase, useValue: { execute: getMatchesSpy } },
        { provide: GetMatchUsecase, useValue: { execute: () => of(mockMatch) } },
        {
          provide: ScheduleMatchUsecase,
          useValue: { execute: () => of(mockMatch) },
        },
        {
          provide: RescheduleMatchUsecase,
          useValue: { execute: () => of(mockMatch) },
        },
        { provide: StartMatchUsecase, useValue: { execute: startMatchSpy } },
        {
          provide: UpdateMatchScoreUsecase,
          useValue: { execute: updateScoreSpy },
        },
        {
          provide: FinishMatchUsecase,
          useValue: {
            execute: () => of({ ...mockMatch, status: 'finished' as const }),
          },
        },
        {
          provide: GetCompetitionsUsecase,
          useValue: {
            execute: () =>
              of([
                {
                  id: '22222222-2222-2222-2222-222222222222',
                  name: 'LaLiga',
                  competitionType: 'league',
                  scope: 'domestic',
                  countryCode: 'ES',
                  createdAt: '2026-11-25T01:00:00Z',
                },
              ]),
          },
        },
        {
          provide: GetSeasonsByCompetitionUsecase,
          useValue: {
            execute: () =>
              of([
                {
                  id: mockMatch.seasonId,
                  competitionId: '22222222-2222-2222-2222-222222222222',
                  name: '2025/2026',
                  startDate: '2025-08-15',
                  endDate: '2026-05-30',
                  status: 'active',
                  createdAt: '2026-11-25T01:00:00Z',
                },
              ]),
          },
        },
        {
          provide: GetTeamsUsecase,
          useValue: {
            execute: () =>
              of([
                {
                  id: mockMatch.homeTeamId,
                  name: 'Real Madrid CF',
                  createdAt: '2026-11-25T01:00:00Z',
                },
                {
                  id: mockMatch.awayTeamId,
                  name: 'FC Barcelona',
                  createdAt: '2026-11-25T01:00:00Z',
                },
              ]),
          },
        },
      ],
    });
    store = TestBed.inject(MatchesStore);
  });

  it('should load catalogs, linked season, and matches via rxResource', () => {
    store.loadReferenceData();
    TestBed.tick();
    TestBed.tick();

    expect(store.selectedSeasonId()).toBe(mockMatch.seasonId);
    expect(getMatchesSpy).toHaveBeenCalledWith({
      seasonId: mockMatch.seasonId,
      status: null,
      matchday: null,
    });
    expect(store.matches()).toEqual([mockMatch]);
  });

  it('should cancel stale matches request when filters change rapidly', () => {
    const slowMatches$ = new Subject<Match[]>();
    const liveMatch: Match = {
      ...mockMatch,
      status: 'live',
      score: { home: 1, away: 0 },
    };

    getMatchesSpy.mockImplementation((filters) => {
      if (!filters.status) {
        return slowMatches$.asObservable();
      }
      return of([liveMatch]);
    });

    store.loadReferenceData();
    TestBed.tick();
    TestBed.tick();

    expect(slowMatches$.observed).toBe(true);

    store.setFilters('live', 14);
    TestBed.tick();

    expect(slowMatches$.observed).toBe(false);
    expect(store.matches()).toEqual([liveMatch]);
  });

  it('should sync selectedMatch and list on startMatch and updateScore', async () => {
    store.loadReferenceData();
    store.loadMatchDetail(mockMatch.id);
    TestBed.tick();
    TestBed.tick();

    await store.startMatch(mockMatch.id);
    expect(store.selectedMatch()?.status).toBe('live');
    expect(store.selectedMatch()?.score).toEqual({ home: 0, away: 0 });
    expect(store.matches()[0].status).toBe('live');

    await store.updateScore(mockMatch.id, { homeScore: 2, awayScore: 1 });
    expect(store.selectedMatch()?.score).toEqual({ home: 2, away: 1 });
  });

  it('should return serverError when updateScore fails with 422', async () => {
    updateScoreSpy.mockReturnValueOnce(
      throwError(() => new Error('El partido debe estar en live.')),
    );

    const result = await store.updateScore(mockMatch.id, {
      homeScore: 1,
      awayScore: 0,
    });

    expect(result).toEqual({
      kind: 'serverError',
      message: 'El partido debe estar en live.',
    });
    expect(store.error()).toBe('El partido debe estar en live.');
  });

  it('should patch selectedMatch and list on applyLiveEvent pushes', () => {
    store.loadReferenceData();
    store.loadMatchDetail(mockMatch.id);
    TestBed.tick();
    TestBed.tick();

    store.applyLiveEvent({
      kind: 'match_started',
      matchId: mockMatch.id,
      status: 'in_progress',
    });
    expect(store.selectedMatch()?.status).toBe('live');
    expect(store.selectedMatch()?.score).toEqual({ home: 0, away: 0 });
    expect(store.matches()[0].status).toBe('live');

    store.applyLiveEvent({
      kind: 'match_score_updated',
      matchId: mockMatch.id,
      homeScore: 3,
      awayScore: 2,
    });
    expect(store.selectedMatch()?.score).toEqual({ home: 3, away: 2 });

    store.applyLiveEvent({
      kind: 'match_finished',
      matchId: mockMatch.id,
      homeScore: 3,
      awayScore: 2,
      status: 'finished',
    });
    expect(store.selectedMatch()?.status).toBe('finished');
    expect(store.matches()[0].status).toBe('finished');
  });
});
