import { TestBed } from '@angular/core/testing';
import { API_CONFIG } from '@core/config/api.config';
import { MatchLiveEvent } from '@match-events/domain/match-event-model';
import {
  buildLiveMatchWebSocketUrl,
  MATCH_LIVE_WEBSOCKET_FACTORY,
  MatchLiveSocketAdapter,
  WebSocketLike,
} from './match-live-socket-adapter';

class FakeWebSocket implements WebSocketLike {
  readyState = 1;
  onopen: ((ev: Event) => void) | null = null;
  onmessage: ((ev: MessageEvent) => void) | null = null;
  onerror: ((ev: Event) => void) | null = null;
  onclose: ((ev: CloseEvent) => void) | null = null;
  sent: string[] = [];
  closedWith: { code?: number; reason?: string } | null = null;

  send(data: string): void {
    this.sent.push(data);
  }

  close(code?: number, reason?: string): void {
    this.readyState = 3;
    this.closedWith = { code, reason };
  }
}

describe('MatchLiveSocketAdapter', () => {
  let adapter: MatchLiveSocketAdapter;
  let createdUrl = '';
  let fakeSocket: FakeWebSocket;

  beforeEach(() => {
    vi.useFakeTimers();
    fakeSocket = new FakeWebSocket();

    TestBed.configureTestingModule({
      providers: [
        MatchLiveSocketAdapter,
        {
          provide: API_CONFIG,
          useValue: { baseUrl: 'http://localhost:8000/api/v1' },
        },
        {
          provide: MATCH_LIVE_WEBSOCKET_FACTORY,
          useValue: (url: string) => {
            createdUrl = url;
            return fakeSocket;
          },
        },
      ],
    });

    adapter = TestBed.inject(MatchLiveSocketAdapter);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should build ws URL correctly from http/https base URLs', () => {
    expect(buildLiveMatchWebSocketUrl('http://localhost:8000/api/v1', 'match-1')).toBe(
      'ws://localhost:8000/api/v1/matches/match-1/live',
    );

    expect(buildLiveMatchWebSocketUrl('https://api.example.com/api/v1/', 'match-1')).toBe(
      'wss://api.example.com/api/v1/matches/match-1/live',
    );
  });

  it('should parse handshake, push events, heartbeat ping/pong, and close on unsubscribe', () => {
    const received: MatchLiveEvent[] = [];
    const subscription = adapter.connect('match-1').subscribe({
      next: (ev) => received.push(ev),
    });

    expect(createdUrl).toBe('ws://localhost:8000/api/v1/matches/match-1/live');

    fakeSocket.onopen?.(new Event('open'));
    fakeSocket.onmessage?.(
      new MessageEvent('message', {
        data: JSON.stringify({
          event: 'connected',
          match_id: 'match-1',
          message: 'Connected to real-time live match timeline',
        }),
      }),
    );

    vi.advanceTimersByTime(25_000);
    expect(fakeSocket.sent).toEqual(['ping']);

    fakeSocket.onmessage?.(new MessageEvent('message', { data: 'pong' }));
    fakeSocket.onmessage?.(
      new MessageEvent('message', {
        data: JSON.stringify({
          event: 'match_score_updated',
          match_id: 'match-1',
          home_score: 2,
          away_score: 1,
        }),
      }),
    );
    fakeSocket.onmessage?.(
      new MessageEvent('message', {
        data: JSON.stringify({
          event: 'match_event_recorded',
          match_id: 'match-1',
          data: {
            id: 'evt-1',
            match_id: 'match-1',
            event_type: 'goal',
            minute: 67,
            extra_minute: 0,
            team_id: 'team-1',
            player_id: 'player-1',
            related_player_id: null,
            detail: { body_part: 'right_foot', xg: 0.42 },
            created_at: '2026-11-25T01:00:00Z',
          },
        }),
      }),
    );

    expect(received.map((item) => item.kind)).toEqual([
      'connected',
      'pong',
      'match_score_updated',
      'match_event_recorded',
    ]);

    subscription.unsubscribe();
    expect(fakeSocket.closedWith).toEqual({
      code: 1000,
      reason: 'Client disconnected',
    });
  });
});
