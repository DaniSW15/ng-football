import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { MatchEventHttpAdapter } from './match-event-http-adapter';

describe('MatchEventHttpAdapter', () => {
  let adapter: MatchEventHttpAdapter;
  let httpTesting: HttpTestingController;

  const matchId = '80211a0a-b3f6-4ed7-abb3-60cf5e184e61';
  const eventDto = {
    id: '66666666-6666-6666-6666-666666666666',
    match_id: matchId,
    event_type: 'goal' as const,
    minute: 67,
    extra_minute: 0,
    team_id: '11111111-1111-1111-1111-111111111111',
    player_id: '44444444-4444-4444-4444-444444444444',
    related_player_id: null,
    detail: { body_part: 'right_foot', xg: 0.42 },
    created_at: '2026-11-25T01:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MatchEventHttpAdapter,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    adapter = TestBed.inject(MatchEventHttpAdapter);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should fetch chronological events via GET /matches/{matchId}/events', () => {
    let result: unknown;
    adapter.getByMatchId(matchId).subscribe((res) => (result = res));

    const req = httpTesting.expectOne(`/matches/${matchId}/events`);
    expect(req.request.method).toBe('GET');
    req.flush([eventDto]);

    expect(result).toEqual([
      {
        id: eventDto.id,
        matchId,
        eventType: 'goal',
        minute: 67,
        extraMinute: 0,
        teamId: eventDto.team_id,
        playerId: eventDto.player_id,
        relatedPlayerId: null,
        detail: { body_part: 'right_foot', xg: 0.42 },
        createdAt: eventDto.created_at,
      },
    ]);
  });

  it('should record an event via POST /matches/{matchId}/events', () => {
    let result: unknown;
    adapter
      .record(matchId, {
        eventType: 'goal',
        minute: 67,
        extraMinute: 0,
        teamId: eventDto.team_id,
        playerId: eventDto.player_id,
        relatedPlayerId: null,
        detail: { body_part: 'right_foot', xg: 0.42 },
      })
      .subscribe((res) => (result = res));

    const req = httpTesting.expectOne(`/matches/${matchId}/events`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      event_type: 'goal',
      minute: 67,
      extra_minute: 0,
      team_id: eventDto.team_id,
      player_id: eventDto.player_id,
      related_player_id: null,
      detail: { body_part: 'right_foot', xg: 0.42 },
    });

    req.flush(eventDto);
    expect(result).toMatchObject({ id: eventDto.id, minute: 67 });
  });

  it('should delete an event via DELETE /events/{eventId}', () => {
    let completed = false;
    adapter.delete(eventDto.id).subscribe({
      complete: () => (completed = true),
    });

    const req = httpTesting.expectOne(`/events/${eventDto.id}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });

    expect(completed).toBe(true);
  });
});
