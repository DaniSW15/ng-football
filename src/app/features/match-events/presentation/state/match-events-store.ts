import { computed, inject, Service, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  catchError,
  EMPTY,
  firstValueFrom,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { Player } from '@players/domain/player-model';
import { GetPlayers } from '@players/application/get-players';
import {
  MatchEvent,
  MatchLiveConnectionState,
  MatchLiveEvent,
  RecordMatchEventPayload,
} from '@match-events/domain/match-event-model';
import { sortMatchEventsChronologically } from '@match-events/domain/match-event-labels.utils';
import { MatchLiveStream } from '@match-events/domain/match-live-stream';
import { GetMatchEventsUsecase } from '@match-events/application/get-match-events-usecase';
import { RecordMatchEventUsecase } from '@match-events/application/record-match-event-usecase';
import { DeleteMatchEventUsecase } from '@match-events/application/delete-match-event-usecase';

/**
 * Signal-based store para eventos de un partido y stream WebSocket en vivo.
 */
@Service({ autoProvided: false })
export class MatchEventsStore {
  private readonly getEventsUC = inject(GetMatchEventsUsecase);
  private readonly recordEventUC = inject(RecordMatchEventUsecase);
  private readonly deleteEventUC = inject(DeleteMatchEventUsecase);
  private readonly getPlayersUC = inject(GetPlayers);
  private readonly matchLiveStream = inject(MatchLiveStream);

  readonly selectedMatchId = signal<string | null>(null);
  readonly players = signal<Player[]>([]);
  readonly mutating = signal(false);

  private readonly actionError = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  // --- Live WebSocket State ---
  readonly connectionState = signal<MatchLiveConnectionState>('disconnected');
  readonly liveHandshakeMessage = signal<string | null>(null);
  readonly lastHeartbeatAt = signal<string | null>(null);
  readonly liveError = signal<string | null>(null);

  private readonly liveTrigger$ = new Subject<string | null>();
  private readonly liveUpdatesSubject = new Subject<MatchLiveEvent>();
  readonly liveUpdates$ = this.liveUpdatesSubject.asObservable();

  // --- Events Resource ---
  private readonly eventsResource = rxResource<MatchEvent[], string | undefined>(
    {
      params: () => this.selectedMatchId() ?? undefined,
      stream: ({ params }) => this.getEventsUC.execute(params),
      defaultValue: [],
    }
  );

  readonly events = computed(() =>
    sortMatchEventsChronologically(
      this.eventsResource.hasValue() ? this.eventsResource.value() : []
    )
  );

  readonly eventCount = computed(() => this.events().length);

  readonly isLoading = computed(() => this.eventsResource.isLoading());

  readonly error = computed(
    () =>
      this.actionError() ?? this.eventsResource.error()?.message ?? null
  );

  readonly playerById = computed(
    () => new Map(this.players().map((player) => [player.id, player]))
  );

  constructor() {
    this.liveTrigger$
      .pipe(
        switchMap((matchId) => {
          if (!matchId) {
            this.connectionState.set('disconnected');
            this.liveHandshakeMessage.set(null);
            this.liveError.set(null);
            return EMPTY;
          }

          this.connectionState.set('connecting');
          this.liveError.set(null);

          return this.matchLiveStream.connect(matchId).pipe(
            tap({
              next: (event) => this.handleLiveEvent(event),
              complete: () => {
                if (
                  this.connectionState() === 'connected' ||
                  this.connectionState() === 'connecting'
                ) {
                  this.connectionState.set('disconnected');
                }
              },
            }),
            catchError((err) => {
              this.connectionState.set('error');
              this.liveError.set(
                err instanceof Error
                  ? err.message
                  : 'Error en la conexión en tiempo real.'
              );
              return EMPTY;
            })
          );
        }),
        takeUntilDestroyed()
      )
      .subscribe();
  }

  clearFeedback(): void {
    this.actionError.set(null);
    this.successMessage.set(null);
  }

  loadMatchEvents(matchId: string): void {
    this.clearFeedback();
    this.selectedMatchId.set(matchId);
    this.liveTrigger$.next(matchId);

    if (this.players().length === 0) {
      this.getPlayersUC.execute().subscribe({
        next: (players) => this.players.set(players),
        error: () => {},
      });
    }
  }

  reconnectLive(): void {
    const matchId = this.selectedMatchId();
    if (matchId) {
      this.liveTrigger$.next(matchId);
    }
  }

  disconnectLive(): void {
    this.liveTrigger$.next(null);
  }

  async recordEvent(
    matchId: string,
    payload: RecordMatchEventPayload
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    this.mutating.set(true);
    try {
      const created = await firstValueFrom(
        this.recordEventUC.execute(matchId, payload)
      );
      this.upsertEvent(created);
      this.mutating.set(false);
      this.successMessage.set('Evento registrado correctamente.');
      return;
    } catch (err) {
      this.mutating.set(false);
      const message =
        err instanceof Error ? err.message : 'No se pudo registrar el evento.';
      this.actionError.set(message);
      return { kind: 'serverError', message };
    }
  }

  async deleteEvent(eventId: string): Promise<void> {
    this.clearFeedback();
    this.mutating.set(true);
    try {
      await firstValueFrom(this.deleteEventUC.execute(eventId));
      this.eventsResource.update((current) =>
        current.filter((item) => item.id !== eventId)
      );
      this.mutating.set(false);
      this.successMessage.set('Evento eliminado correctamente.');
    } catch (err) {
      this.mutating.set(false);
      this.actionError.set(
        err instanceof Error ? err.message : 'No se pudo eliminar el evento.'
      );
    }
  }

  private handleLiveEvent(event: MatchLiveEvent): void {
    switch (event.kind) {
      case 'connected':
        this.connectionState.set('connected');
        this.liveHandshakeMessage.set(event.message);
        this.liveError.set(null);
        break;
      case 'pong':
        this.lastHeartbeatAt.set(event.receivedAt);
        break;
      case 'match_event_recorded':
        if (event.matchId === this.selectedMatchId()) {
          this.upsertEvent(event.event);
        }
        this.liveUpdatesSubject.next(event);
        break;
      case 'match_started':
      case 'match_score_updated':
      case 'match_finished':
        this.liveUpdatesSubject.next(event);
        break;
    }
  }

  private upsertEvent(incoming: MatchEvent): void {
    this.eventsResource.update((current) => {
      const exists = current.some((item) => item.id === incoming.id);
      if (exists) {
        return current.map((item) =>
          item.id === incoming.id ? incoming : item
        );
      }
      return [...current, incoming];
    });
  }
}
