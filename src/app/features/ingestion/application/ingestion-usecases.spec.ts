import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { IngestionRepository } from '@ingestion/domain/ingestion-repository';
import { IngestSeasonFixturesUsecase } from './ingest-season-fixtures-usecase';
import { IngestMatchResultUsecase } from './ingest-match-result-usecase';
import { GetIngestionJobUsecase } from './get-ingestion-job-usecase';
import { GetIngestionJobsUsecase } from './get-ingestion-jobs-usecase';

describe('Ingestion Application Usecases', () => {
  const repoMock = {
    ingestSeasonFixtures: vi.fn().mockReturnValue(of({})),
    ingestMatchResult: vi.fn().mockReturnValue(of({})),
    getJobById: vi.fn().mockReturnValue(of({})),
    getJobs: vi.fn().mockReturnValue(of([])),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: IngestionRepository, useValue: repoMock },
        IngestSeasonFixturesUsecase,
        IngestMatchResultUsecase,
        GetIngestionJobUsecase,
        GetIngestionJobsUsecase,
      ],
    });
  });

  it('should delegate all ingestion operations to IngestionRepository', () => {
    TestBed.inject(IngestSeasonFixturesUsecase)
      .execute({
        seasonId: 'a7d846ec-314c-480f-9101-9b270efc89b1',
        source: 'mock',
      })
      .subscribe();
    TestBed.inject(IngestMatchResultUsecase)
      .execute({
        matchId: '80211a0a-b3f6-4ed7-abb3-60cf5e184e61',
        source: 'sports_data_api',
      })
      .subscribe();
    TestBed.inject(GetIngestionJobUsecase)
      .execute('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa')
      .subscribe();
    TestBed.inject(GetIngestionJobsUsecase).execute(25).subscribe();

    expect(repoMock.ingestSeasonFixtures).toHaveBeenCalledWith(
      'a7d846ec-314c-480f-9101-9b270efc89b1',
      'mock',
    );
    expect(repoMock.ingestMatchResult).toHaveBeenCalledWith(
      '80211a0a-b3f6-4ed7-abb3-60cf5e184e61',
      'sports_data_api',
    );
    expect(repoMock.getJobById).toHaveBeenCalledWith('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
    expect(repoMock.getJobs).toHaveBeenCalledWith(25);
  });

  it('should default limit to 20 when getting recent ingestion jobs', () => {
    TestBed.inject(GetIngestionJobsUsecase).execute().subscribe();
    expect(repoMock.getJobs).toHaveBeenCalledWith(20);
  });
});
