import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of, Subject } from 'rxjs';
import { MatchDetailPage } from './match-detail';
import { MatchesStore } from '@matches/presentation/state/matches-store';
import { MatchLiveEvent } from '@match-events/domain/match-event-model';
import { MatchEventsStore } from '@match-events/presentation/state/match-events-store';

describe('MatchDetailPage', () => {
  let component: MatchDetailPage;
  let fixture: ComponentFixture<MatchDetailPage>;
  let loadMatchDetailSpy: ReturnType<typeof vi.fn>;
  let loadMatchEventsSpy: ReturnType<typeof vi.fn>;
  let applyLiveEventSpy: ReturnType<typeof vi.fn>;
  let liveUpdates$: Subject<MatchLiveEvent>;

  beforeEach(async () => {
    loadMatchDetailSpy = vi.fn();
    loadMatchEventsSpy = vi.fn();
    applyLiveEventSpy = vi.fn();
    liveUpdates$ = new Subject<MatchLiveEvent>();

    await TestBed.configureTestingModule({
      imports: [MatchDetailPage],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(
              convertToParamMap({
                matchId: '80211a0a-b3f6-4ed7-abb3-60cf5e184e61',
              }),
            ),
          },
        },
        {
          provide: MatchesStore,
          useValue: {
            selectedMatch: signal({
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
            }),
            teamById: signal(new Map()),
            isDetailLoading: signal(false),
            mutating: signal(false),
            error: signal(null),
            successMessage: signal(null),
            loadMatchDetail: loadMatchDetailSpy,
            startMatch: async () => undefined,
            rescheduleMatch: async () => undefined,
            updateScore: async () => undefined,
            finishMatch: async () => undefined,
            applyLiveEvent: applyLiveEventSpy,
          },
        },
        {
          provide: MatchEventsStore,
          useValue: {
            events: signal([]),
            players: signal([]),
            playerById: signal(new Map()),
            isLoading: signal(false),
            mutating: signal(false),
            error: signal(null),
            successMessage: signal(null),
            connectionState: signal('connected'),
            liveHandshakeMessage: signal('Connected to real-time live match timeline'),
            lastHeartbeatAt: signal(null),
            liveError: signal(null),
            liveUpdates$: liveUpdates$.asObservable(),
            loadMatchEvents: loadMatchEventsSpy,
            reconnectLive: vi.fn(),
            recordEvent: async () => undefined,
            deleteEvent: async () => undefined,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MatchDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load match detail from route parameter', () => {
    expect(component).toBeTruthy();
    expect(loadMatchDetailSpy).toHaveBeenCalledWith('80211a0a-b3f6-4ed7-abb3-60cf5e184e61');
    expect(loadMatchEventsSpy).toHaveBeenCalledWith('80211a0a-b3f6-4ed7-abb3-60cf5e184e61');
    expect(component.canStart()).toBe(true);
    expect(component.canReschedule()).toBe(true);
    expect(component.canUpdateScore()).toBe(false);

    liveUpdates$.next({
      kind: 'match_score_updated',
      matchId: '80211a0a-b3f6-4ed7-abb3-60cf5e184e61',
      homeScore: 1,
      awayScore: 0,
    });
    expect(applyLiveEventSpy).toHaveBeenCalledWith({
      kind: 'match_score_updated',
      matchId: '80211a0a-b3f6-4ed7-abb3-60cf5e184e61',
      homeScore: 1,
      awayScore: 0,
    });
    expect(component.canWriteMatches()).toBe(false);
    expect(fixture.nativeElement.querySelector('app-readonly-notice')).toBeTruthy();
    expect(component.canWriteMatches()).toBe(false);
    expect(
      fixture.nativeElement.querySelector('app-readonly-notice')
    ).toBeTruthy();
  });
});
