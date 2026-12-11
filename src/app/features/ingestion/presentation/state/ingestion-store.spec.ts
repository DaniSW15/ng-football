import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { GetCompetitionsUsecase } from '@competitions/application/get-competitions-usecase';
import { GetSeasonsByCompetitionUsecase } from '@seasons/application/get-seasons-by-competition-usecase';
import { GetMatchesUsecase } from '@matches/application/get-matches-usecase';
import { GetTeamsUsecase } from '@teams/application/get-teams-usecase';
import { IngestionJob } from '@ingestion/domain/ingestion-model';
import { IngestSeasonFixturesUsecase } from '@ingestion/application/ingest-season-fixtures-usecase';
import { IngestMatchResultUsecase } from '@ingestion/application/ingest-match-result-usecase';
import { GetIngestionJobUsecase } from '@ingestion/application/get-ingestion-job-usecase';
import { GetIngestionJobsUsecase } from '@ingestion/application/get-ingestion-jobs-usecase';
import { IngestionStore } from './ingestion-store';

describe('IngestionStore', () => {
  const completedJob: IngestionJob = {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    entityType: 'fixtures',
    source: 'mock',
    status: 'completed',
    recordsProcessed: 10,
    errorMessage: null,
    contextMetadata: { season_id: 'season-1' },
    startedAt: '2026-11-25T01:00:00Z',
    finishedAt: '2026-11-25T01:00:01Z',
  };

  const competition = {
    id: 'comp-1',
    name: 'LaLiga',
    competitionType: 'league' as const,
    scope: 'domestic' as const,
    countryCode: 'ES',
    createdAt: '2026-01-01T00:00:00Z',
  };

  const season = {
    id: 'a7d846ec-314c-480f-9101-9b270efc89b1',
    competitionId: 'comp-1',
    name: '2026/27',
    startDate: '2026-08-01',
    endDate: '2027-05-30',
    status: 'active' as const,
    createdAt: '2026-01-01T00:00:00Z',
  };

  const match = {
    id: '80211a0a-b3f6-4ed7-abb3-60cf5e184e61',
    seasonId: season.id,
    homeTeamId: 'team-1',
    awayTeamId: 'team-2',
    kickoffAt: '2026-11-28T20:00:00Z',
    status: 'scheduled' as const,
    matchday: 14,
    score: null,
    version: 1,
    createdAt: '2026-11-25T01:00:00Z',
    updatedAt: '2026-11-25T01:00:00Z',
  };

  let store: IngestionStore;
  let getJobSpy: ReturnType<typeof vi.fn>;
  let ingestFixturesSpy: ReturnType<typeof vi.fn>;
  let ingestMatchResultSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    getJobSpy = vi.fn().mockReturnValue(of(completedJob));
    ingestFixturesSpy = vi.fn().mockReturnValue(of({ ...completedJob, id: 'job-fixtures-2' }));
    ingestMatchResultSpy = vi.fn().mockReturnValue(
      of({
        ...completedJob,
        id: 'job-match-2',
        entityType: 'match_result',
        recordsProcessed: 1,
      }),
    );

    TestBed.configureTestingModule({
      providers: [
        IngestionStore,
        {
          provide: GetIngestionJobsUsecase,
          useValue: { execute: () => of([completedJob]) },
        },
        {
          provide: GetIngestionJobUsecase,
          useValue: { execute: getJobSpy },
        },
        {
          provide: IngestSeasonFixturesUsecase,
          useValue: { execute: ingestFixturesSpy },
        },
        {
          provide: IngestMatchResultUsecase,
          useValue: { execute: ingestMatchResultSpy },
        },
        {
          provide: GetCompetitionsUsecase,
          useValue: { execute: () => of([competition]) },
        },
        {
          provide: GetSeasonsByCompetitionUsecase,
          useValue: { execute: () => of([season]) },
        },
        {
          provide: GetMatchesUsecase,
          useValue: { execute: () => of([match]) },
        },
        {
          provide: GetTeamsUsecase,
          useValue: {
            execute: () =>
              of([
                { id: 'team-1', name: 'Real Madrid', createdAt: '2026-01-01T00:00:00Z' },
                { id: 'team-2', name: 'FC Barcelona', createdAt: '2026-01-01T00:00:00Z' },
              ]),
          },
        },
      ],
    });

    store = TestBed.inject(IngestionStore);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should load initial jobs, cascade reference data, and trigger fixtures ingestion', async () => {
    TestBed.tick();
    expect(store.jobs()).toEqual([completedJob]);

    store.loadReferenceData();
    TestBed.tick();
    expect(store.selectedCompetitionId()).toBe('comp-1');
    expect(store.selectedSeasonId()).toBe(season.id);
    expect(store.selectedMatchId()).toBe(match.id);

    await store.triggerSeasonFixtures({ seasonId: season.id, source: 'mock' });
    expect(store.jobs()[0].id).toBe('job-fixtures-2');
    expect(store.selectedJob()?.id).toBe('job-fixtures-2');
    expect(store.isPolling()).toBe(false);
  });

  it('should auto-poll running jobs with RxJS timer until a terminal status arrives', async () => {
    vi.useFakeTimers();

    const pendingJob: IngestionJob = {
      ...completedJob,
      id: 'job-async-1',
      entityType: 'match_result',
      status: 'running',
      recordsProcessed: 0,
      finishedAt: null,
    };
    const finishedAsyncJob: IngestionJob = {
      ...pendingJob,
      status: 'completed',
      recordsProcessed: 3,
      finishedAt: '2026-11-25T01:00:05Z',
    };

    ingestMatchResultSpy.mockReturnValueOnce(of(pendingJob));
    getJobSpy
      .mockReturnValueOnce(of({ ...pendingJob, recordsProcessed: 1 }))
      .mockReturnValueOnce(of(finishedAsyncJob));

    await store.triggerMatchResult({ matchId: match.id, source: 'sports_data_api' });
    expect(store.selectedJob()?.status).toBe('running');
    expect(store.isPolling()).toBe(true);

    await vi.advanceTimersByTimeAsync(3000);
    expect(store.selectedJob()?.recordsProcessed).toBe(1);
    expect(store.isPolling()).toBe(true);

    await vi.advanceTimersByTimeAsync(3000);
    expect(store.selectedJob()?.status).toBe('completed');
    expect(store.selectedJob()?.recordsProcessed).toBe(3);
    expect(store.jobs()[0].status).toBe('completed');
    expect(store.isPolling()).toBe(false);
  });

  it('should cancel obsolete job lookup requests on rapid switches', () => {
    const slowJob$ = new Subject<IngestionJob>();
    getJobSpy.mockImplementation((jobId) => {
      if (jobId === 'slow-job') {
        return slowJob$.asObservable();
      }
      return of({ ...completedJob, id: jobId });
    });

    store.loadJob('slow-job');
    TestBed.tick();
    expect(slowJob$.observed).toBe(true);

    store.loadJob('fast-job');
    TestBed.tick();
    expect(slowJob$.observed).toBe(false);
    expect(store.selectedJob()?.id).toBe('fast-job');
  });

  it('should expose action error when ingestion trigger fails', async () => {
    ingestFixturesSpy.mockReturnValueOnce(throwError(() => new Error('Permiso insuficiente')));

    const result = await store.triggerSeasonFixtures({
      seasonId: season.id,
      source: 'mock',
    });

    expect(result).toEqual({
      kind: 'serverError',
      message: 'Permiso insuficiente',
    });
    expect(store.error()).toBe('Permiso insuficiente');
  });
});
