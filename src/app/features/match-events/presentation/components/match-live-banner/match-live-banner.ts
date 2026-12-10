import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { MatchLiveConnectionState } from '@match-events/domain/match-event-model';

const CONNECTION_LABELS: Record<MatchLiveConnectionState, string> = {
  connected: 'En vivo conectado',
  connecting: 'Conectando al servidor en vivo...',
  disconnected: 'Desconectado del stream en vivo',
  error: 'Error en stream en vivo',
};

@Component({
  selector: 'app-match-live-banner',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './match-live-banner.html',
  styleUrl: './match-live-banner.scss',
})
export class MatchLiveBanner {
  readonly connectionState = input.required<MatchLiveConnectionState>();
  readonly handshakeMessage = input<string | null>(null);
  readonly lastHeartbeatAt = input<string | null>(null);
  readonly errorMessage = input<string | null>(null);

  readonly reconnectRequested = output<void>();

  readonly statusLabel = computed(
    () => CONNECTION_LABELS[this.connectionState()] ?? this.connectionState(),
  );

  onReconnect(): void {
    this.reconnectRequested.emit();
  }
}
