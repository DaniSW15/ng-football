import { TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';
import { GetPlayers } from '@players/application/get-players';
import { MatchLiveEvent } from '@match-events/domain/match-event-model';
import { MatchLiveStream } from '@match-events/domain/match-live-stream';
import { GetMatchEventsUsecase } from '@match-events/application/get-match-events-usecase';
import { RecordMatchEventUsecase } from '@match-events/application/record-match-event-usecase';
import { DeleteMatchEventUsecase } from '@match-events/application/delete-match-event-usecase';
import { MatchEventsStore } from './match-events-store';

describe('MatchEventsStore', () => {
  const matchId = 'match-1';

  const existingEvent = {
    id: 'evt-1',
    matchId,
    eventType: 'yellow_card' as const,
    minute: 12,
    extraMinute: 0,
    teamId: 'team-1',
    playerId: 'player-1',
    relatedPlayerId: null,
    detail: null,
    createdAt: '2026-11-28T20:12:00Z',
  };

  const newEvent = {
    id: 'evt-2',
    matchId,
    eventType: 'goal' as const,
    minute: 67,
    extraMinute: 0,
    teamId: 'team-1',
    playerId: 'player-1',
    relatedPlayerId: null,
    detail: { xg: 0.42 },
    createdAt: '2026-11-28T21:20:00Z',
  };

  let store: MatchEventsStore;
  let liveStream$: Subject<MatchLiveEvent>;
  let recordSpy: ReturnType<typeof vi.fn>;
  let deleteSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    liveStream$ = new Subject<MatchLiveEvent>();
    recordSpy = vi.fn().mockReturnValue(of(newEvent));
    deleteSpy = vi.fn().mockReturnValue(of(void 0));

    TestBed.configureTestingModule({
      providers: [
        MatchEventsStore,
        {
          provide: GetMatchEventsUsecase,
          useValue: { execute: () => of([existingEvent]) },
        },
        {
          provide: RecordMatchEventUsecase,
          useValue: { execute: recordSpy },
        },
        {
          provide: DeleteMatchEventUsecase,
          useValue: { execute: deleteSpy },
        },
        {
          provide: GetPlayers,
          useValue: { execute: () => of([]) },
        },
        {
          provide: MatchLiveStream,
          useValue: { connect: () => liveStream$.asObservable() },
        },
      ],
    });

    store = TestBed.inject(MatchEventsStore);
  });

  it('should load events, connect WebSocket, and deduplicate WS match_event_recorded', async () => {
    const emittedUpdates: MatchLiveEvent[] = [];
    store.liveUpdates$.subscribe((ev) => emittedUpdates.push(ev));

    store.loadMatchEvents(matchId);
    TestBed.tick();

    expect(store.connectionState()).toBe('connecting');
    expect(store.events()).toEqual([existingEvent]);

    liveStream$.next({
      kind: 'connected',
      matchId,
      message: 'Connected to real-time live match timeline',
    });
    expect(store.connectionState()).toBe('connected');

    // Record via HTTP
    await store.recordEvent(matchId, {
      eventType: 'goal',
      minute: 67,
      extraMinute: 0,
      teamId: 'team-1',
      playerId: 'player-1',
      relatedPlayerId: null,
      detail: { xg: 0.42 },
    });

    // WS echoes the exact same event id -> should not duplicate
    liveStream$.next({
      kind: 'match_event_recorded',
      matchId,
      event: newEvent,
    });

    expect(store.events().map((e) => e.id)).toEqual(['evt-1', 'evt-2']);

    // Score update push flows through liveUpdates$
    liveStream$.next({
      kind: 'match_score_updated',
      matchId,
      homeScore: 1,
      awayScore: 0,
    });
    expect(emittedUpdates.map((u) => u.kind)).toEqual([
      'match_event_recorded',
      'match_score_updated',
    ]);
  });

  it('should delete event from store state on deleteEvent()', async () => {
    store.loadMatchEvents(matchId);
    TestBed.tick();

    await store.deleteEvent('evt-1');
    expect(deleteSpy).toHaveBeenCalledWith('evt-1');
    expect(store.events()).toEqual([]);
  });
});
