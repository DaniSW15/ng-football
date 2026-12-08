import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { RosterHttpAdapter } from './roster-http-adapter';

describe('RosterHttpAdapter', () => {
  let adapter: RosterHttpAdapter;
  let httpTesting: HttpTestingController;

  const sampleDto = {
    id: '55555555-5555-5555-5555-555555555555',
    player_id: '44444444-4444-4444-4444-444444444444',
    team_id: '11111111-1111-1111-1111-111111111111',
    season_id: 'a7d846ec-314c-480f-9101-9b270efc89b1',
    start_date: '2025-08-01',
    end_date: null,
    shirt_number: 7,
    created_at: '2026-11-25T01:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        RosterHttpAdapter,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    adapter = TestBed.inject(RosterHttpAdapter);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(adapter).toBeTruthy();
  });

  it('should register player in roster via POST /rosters and map DTOs', () => {
    let result: unknown;
    adapter
      .create({
        playerId: sampleDto.player_id,
        teamId: sampleDto.team_id,
        seasonId: sampleDto.season_id,
        startDate: '2025-08-01',
        endDate: null,
        shirtNumber: null,
      })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne('/rosters');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      player_id: sampleDto.player_id,
      team_id: sampleDto.team_id,
      season_id: sampleDto.season_id,
      start_date: '2025-08-01',
      end_date: null,
      shirt_number: null,
    });

    req.flush({ ...sampleDto, shirt_number: null });
    expect(result).toEqual({
      id: sampleDto.id,
      playerId: sampleDto.player_id,
      teamId: sampleDto.team_id,
      seasonId: sampleDto.season_id,
      startDate: '2025-08-01',
      endDate: null,
      shirtNumber: null,
      createdAt: sampleDto.created_at,
    });
  });

  it('should get team roster via GET /teams/{teamId}/roster with required season_id param', () => {
    let result: unknown;
    adapter
      .getByTeamId(sampleDto.team_id, sampleDto.season_id)
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne(
      (r) =>
        r.url === `/teams/${sampleDto.team_id}/roster` &&
        r.params.get('season_id') === sampleDto.season_id
    );
    expect(req.request.method).toBe('GET');
    req.flush([sampleDto]);

    expect(result).toEqual([
      {
        id: sampleDto.id,
        playerId: sampleDto.player_id,
        teamId: sampleDto.team_id,
        seasonId: sampleDto.season_id,
        startDate: '2025-08-01',
        endDate: null,
        shirtNumber: 7,
        createdAt: sampleDto.created_at,
      },
    ]);
  });

  it('should close membership via PATCH /rosters/{membershipId}/close', () => {
    let result: unknown;
    adapter
      .update(sampleDto.id, { endDate: '2026-06-30' })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne(`/rosters/${sampleDto.id}/close`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ end_date: '2026-06-30' });

    req.flush({ ...sampleDto, end_date: '2026-06-30' });
    expect(result).toMatchObject({
      id: sampleDto.id,
      endDate: '2026-06-30',
    });
  });
});
