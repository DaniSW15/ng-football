import { inject, InjectionToken, Service } from '@angular/core';
import { EMPTY, Observable } from 'rxjs';
import { API_CONFIG } from '@core/config/api.config';
import { MatchLiveEvent } from '@match-events/domain/match-event-model';
import { MatchLiveStream } from '@match-events/domain/match-live-stream';
import { MatchEventApiMapper } from './match-event-api-mapper';

export interface WebSocketLike {
  readonly readyState: number;
  onopen: ((ev: Event) => void) | null;
  onmessage: ((ev: MessageEvent) => void) | null;
  onerror: ((ev: Event) => void) | null;
  onclose: ((ev: CloseEvent) => void) | null;
  send(data: string): void;
  close(code?: number, reason?: string): void;
}

export type WebSocketFactory = (url: string) => WebSocketLike;

export const MATCH_LIVE_WEBSOCKET_FACTORY =
  new InjectionToken<WebSocketFactory | null>('MATCH_LIVE_WEBSOCKET_FACTORY', {
    factory: () =>
      typeof WebSocket !== 'undefined'
        ? (url: string) => new WebSocket(url)
        : null,
  });

const HEARTBEAT_INTERVAL_MS = 25_000;
const WS_CONNECTING = 0;
const WS_OPEN = 1;

export function buildLiveMatchWebSocketUrl(
  apiBaseUrl: string,
  matchId: string
): string {
  const trimmed = apiBaseUrl.replace(/\/+$/, '');
  if (/^https?:\/\//i.test(trimmed)) {
    return `${trimmed.replace(/^http/i, 'ws')}/matches/${matchId}/live`;
  }
  if (typeof window !== 'undefined' && window.location?.host) {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const path = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    return `${protocol}//${window.location.host}${path}/matches/${matchId}/live`;
  }
  const path = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `ws://localhost:8000${path}/matches/${matchId}/live`;
}

/**
 * Adaptador WebSocket para WS /api/v1/matches/{match_id}/live con heartbeat ping/pong.
 */
@Service({ autoProvided: false })
export class MatchLiveSocketAdapter extends MatchLiveStream {
  private readonly apiConfig = inject(API_CONFIG);
  private readonly createSocket = inject(MATCH_LIVE_WEBSOCKET_FACTORY);

  override connect(matchId: string): Observable<MatchLiveEvent> {
    if (!this.createSocket) {
      return EMPTY;
    }

    const url = buildLiveMatchWebSocketUrl(this.apiConfig.baseUrl, matchId);

    return new Observable<MatchLiveEvent>((subscriber) => {
      const socket = this.createSocket!(url);
      let heartbeatTimer: ReturnType<typeof setInterval> | null = null;
      let closedByConsumer = false;

      const clearHeartbeat = () => {
        if (heartbeatTimer !== null) {
          clearInterval(heartbeatTimer);
          heartbeatTimer = null;
        }
      };

      socket.onopen = () => {
        clearHeartbeat();
        heartbeatTimer = setInterval(() => {
          if (socket.readyState === WS_OPEN) {
            socket.send('ping');
          }
        }, HEARTBEAT_INTERVAL_MS);
      };

      socket.onmessage = (event: MessageEvent) => {
        const mapped = MatchEventApiMapper.parseLiveMessage(event.data);
        if (mapped) {
          subscriber.next(mapped);
        }
      };

      socket.onerror = () => {
        clearHeartbeat();
        if (!closedByConsumer) {
          subscriber.error(
            new Error('No se pudo mantener la conexión WebSocket en vivo.')
          );
        }
      };

      socket.onclose = () => {
        clearHeartbeat();
        if (!closedByConsumer) {
          subscriber.complete();
        }
      };

      return () => {
        closedByConsumer = true;
        clearHeartbeat();
        if (
          socket.readyState === WS_CONNECTING ||
          socket.readyState === WS_OPEN
        ) {
          socket.close(1000, 'Client disconnected');
        }
      };
    });
  }
}
