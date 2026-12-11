import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { IngestionHttpAdapter } from './ingestion-http-adapter';

describe('IngestionHttpAdapter', () => {
  let adapter: IngestionHttpAdapter;
  let httpTesting: HttpTestingController;

  const sampleJobDto = {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    entity_type: 'fixtures',
    source: 'mock',
    status: 'completed',
    records_processed: 10,
    error_message: null,
    context_metadata: { season_id: 'a7d846ec-314c-480f-9101-9b270efc89b1' },
    started_at: '2026-11-25T01:00:00Z',
    finished_at: '2026-11-25T01:00:01Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [IngestionHttpAdapter, provideHttpClient(), provideHttpClientTesting()],
    });
    adapter = TestBed.inject(IngestionHttpAdapter);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should trigger season fixtures ingestion via POST /ingestion/seasons/{seasonId}/fixtures', () => {
    let result: unknown;
    adapter
      .ingestSeasonFixtures('a7d846ec-314c-480f-9101-9b270efc89b1', 'mock')
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne(
      '/ingestion/seasons/a7d846ec-314c-480f-9101-9b270efc89b1/fixtures',
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ source: 'mock' });
    req.flush(sampleJobDto);

    expect(result).toEqual({
      id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      entityType: 'fixtures',
      source: 'mock',
      status: 'completed',
      recordsProcessed: 10,
      errorMessage: null,
      contextMetadata: { season_id: 'a7d846ec-314c-480f-9101-9b270efc89b1' },
      startedAt: '2026-11-25T01:00:00Z',
      finishedAt: '2026-11-25T01:00:01Z',
    });
  });

  it('should trigger match result ingestion via POST /ingestion/matches/{matchId}/result', () => {
    let result: unknown;
    adapter
      .ingestMatchResult('80211a0a-b3f6-4ed7-abb3-60cf5e184e61', 'sports_data_api')
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne(
      '/ingestion/matches/80211a0a-b3f6-4ed7-abb3-60cf5e184e61/result',
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ source: 'sports_data_api' });
    req.flush({
      ...sampleJobDto,
      entity_type: 'match_result',
      source: 'sports_data_api',
      status: 'running',
      records_processed: 0,
      finished_at: null,
    });

    expect(result).toMatchObject({
      entityType: 'match_result',
      source: 'sports_data_api',
      status: 'running',
      recordsProcessed: 0,
      finishedAt: null,
    });
  });

  it('should fetch job details via GET /ingestion/jobs/{jobId}', () => {
    let result: unknown;
    adapter.getJobById('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa').subscribe((res) => (result = res));

    const req = httpTesting.expectOne('/ingestion/jobs/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa');
    expect(req.request.method).toBe('GET');
    req.flush({
      ...sampleJobDto,
      status: 'failed',
      error_message: 'Upstream timeout',
      records_processed: 2,
    });

    expect(result).toMatchObject({
      id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      status: 'failed',
      errorMessage: 'Upstream timeout',
      recordsProcessed: 2,
    });
  });

  it('should list jobs with default limit 20 via GET /ingestion/jobs', () => {
    let result: unknown;
    adapter.getJobs().subscribe((res) => (result = res));

    const req = httpTesting.expectOne(
      (r) => r.url === '/ingestion/jobs' && r.params.get('limit') === '20',
    );
    expect(req.request.method).toBe('GET');
    req.flush([sampleJobDto]);

    expect(result).toHaveLength(1);
    expect(result).toEqual([
      {
        id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        entityType: 'fixtures',
        source: 'mock',
        status: 'completed',
        recordsProcessed: 10,
        errorMessage: null,
        contextMetadata: { season_id: 'a7d846ec-314c-480f-9101-9b270efc89b1' },
        startedAt: '2026-11-25T01:00:00Z',
        finishedAt: '2026-11-25T01:00:01Z',
      },
    ]);
  });

  it('should list jobs with custom limit param via GET /ingestion/jobs', () => {
    let result: unknown;
    adapter.getJobs(50).subscribe((res) => (result = res));

    const req = httpTesting.expectOne(
      (r) => r.url === '/ingestion/jobs' && r.params.get('limit') === '50',
    );
    expect(req.request.method).toBe('GET');
    req.flush([]);

    expect(result).toEqual([]);
  });
});
