import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { MatchHttpAdapter } from './match-http-adapter';

describe('MatchHttpAdapter', () => {
  let adapter: MatchHttpAdapter;
  let httpTesting: HttpTestingController;

  const sampleDto = {
    id: '80211a0a-b3f6-4ed7-abb3-60cf5e184e61',
    season_id: 'a7d846ec-314c-480f-9101-9b270efc89b1',
    home_team_id: '11111111-1111-1111-1111-111111111111',
    away_team_id: '55555555-5555-5555-5555-555555555555',
    kickoff_at: '2026-11-28T20:00:00Z',
    status: 'scheduled' as const,
    matchday: 14,
    score: null,
    version: 1,
    created_at: '2026-11-25T01:00:00Z',
    updated_at: '2026-11-25T01:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MatchHttpAdapter,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    adapter = TestBed.inject(MatchHttpAdapter);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(adapter).toBeTruthy();
  });

  it('should schedule a match via POST /matches', () => {
    let result: unknown;
    adapter
      .schedule({
        seasonId: sampleDto.season_id,
        homeTeamId: sampleDto.home_team_id,
        awayTeamId: sampleDto.away_team_id,
        kickoffAt: sampleDto.kickoff_at,
        matchday: 14,
      })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne('/matches');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      season_id: sampleDto.season_id,
      home_team_id: sampleDto.home_team_id,
      away_team_id: sampleDto.away_team_id,
      kickoff_at: sampleDto.kickoff_at,
      matchday: 14,
    });

    req.flush(sampleDto);
    expect(result).toMatchObject({
      id: sampleDto.id,
      status: 'scheduled',
      matchday: 14,
      score: null,
    });
  });

  it('should list matches via GET /matches with required season_id and optional filters', () => {
    let result: unknown;
    adapter
      .getAll({
        seasonId: sampleDto.season_id,
        status: 'live',
        matchday: 14,
      })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne(
      (r) =>
        r.url === '/matches' &&
        r.params.get('season_id') === sampleDto.season_id &&
        r.params.get('status') === 'live' &&
        r.params.get('matchday') === '14'
    );
    expect(req.request.method).toBe('GET');
    req.flush([sampleDto]);

    expect(Array.isArray(result)).toBe(true);
  });

  it('should get a match by id via GET /matches/{id}', () => {
    let result: unknown;
    adapter.getById(sampleDto.id).subscribe((res) => (result = res));

    const req = httpTesting.expectOne(`/matches/${sampleDto.id}`);
    expect(req.request.method).toBe('GET');
    req.flush(sampleDto);

    expect(result).toMatchObject({ id: sampleDto.id, version: 1 });
  });

  it('should reschedule a match via PATCH /matches/{id}/schedule', () => {
    let result: unknown;
    adapter
      .reschedule(sampleDto.id, {
        kickoffAt: '2026-12-01T21:00:00Z',
        matchday: 15,
      })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne(`/matches/${sampleDto.id}/schedule`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({
      kickoff_at: '2026-12-01T21:00:00Z',
      matchday: 15,
    });

    req.flush({ ...sampleDto, matchday: 15, version: 2 });
    expect(result).toMatchObject({ matchday: 15, version: 2 });
  });

  it('should start a match via POST /matches/{id}/start with empty body', () => {
    let result: unknown;
    adapter.start(sampleDto.id).subscribe((res) => (result = res));

    const req = httpTesting.expectOne(`/matches/${sampleDto.id}/start`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeNull();

    req.flush({
      ...sampleDto,
      status: 'live',
      score: { home: 0, away: 0 },
      version: 2,
    });
    expect(result).toMatchObject({
      status: 'live',
      score: { home: 0, away: 0 },
    });
  });

  it('should update live score via PATCH /matches/{id}/score', () => {
    let result: unknown;
    adapter
      .updateScore(sampleDto.id, { homeScore: 2, awayScore: 1 })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne(`/matches/${sampleDto.id}/score`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ home_score: 2, away_score: 1 });

    req.flush({
      ...sampleDto,
      status: 'live',
      score: { home: 2, away: 1 },
      version: 3,
    });
    expect(result).toMatchObject({ score: { home: 2, away: 1 } });
  });

  it('should finish a match via POST /matches/{id}/finish', () => {
    let result: unknown;
    adapter
      .finish(sampleDto.id, { homeScore: null, awayScore: null })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne(`/matches/${sampleDto.id}/finish`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ home_score: null, away_score: null });

    req.flush({
      ...sampleDto,
      status: 'finished',
      score: { home: 2, away: 1 },
      version: 4,
    });
    expect(result).toMatchObject({ status: 'finished' });
  });
});
