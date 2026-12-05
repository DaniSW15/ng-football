import { computed, inject, Service, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  CreatePlayerPayload,
  ListPlayersFilters,
  Player,
  PrimaryPosition,
  UpdatePlayerPayload,
} from '@players/domain/player-model';
import { GetPlayers } from '@players/application/get-players';
import { GetPlayer } from '@players/application/get-player';
import { CreatePlayer } from '@players/application/create-player';
import { UpdatePlayer } from '@players/application/update-player';

export type LoadingState = 'idle' | 'loading' | 'loaded' | 'error';

/**
 * Signal-based store para el Bounded Context de Jugadores.
 */
@Service({ autoProvided: false })
export class PlayersStore {
  private readonly getPlayersUC = inject(GetPlayers);
  private readonly getPlayerUC = inject(GetPlayer);
  private readonly createPlayerUC = inject(CreatePlayer);
  private readonly updatePlayerUC = inject(UpdatePlayer);

  // --- State ---
  readonly players = signal<Player[]>([]);
  readonly selectedPlayer = signal<Player | null>(null);
  readonly searchFilter = signal<string>('');
  readonly positionFilter = signal<'' | PrimaryPosition>('');
  readonly loadingState = signal<LoadingState>('idle');
  readonly detailLoadingState = signal<LoadingState>('idle');
  readonly error = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  // --- Computed ---
  readonly playerCount = computed(() => this.players().length);
  readonly isLoading = computed(() => this.loadingState() === 'loading');
  readonly isDetailLoading = computed(
    () => this.detailLoadingState() === 'loading'
  );

  clearFeedback(): void {
    this.error.set(null);
    this.successMessage.set(null);
  }

  loadPlayers(filters?: ListPlayersFilters): void {
    if (filters?.search !== undefined) {
      this.searchFilter.set(filters.search ?? '');
    }
    if (filters?.position !== undefined) {
      this.positionFilter.set(filters.position ?? '');
    }

    const activeFilters: ListPlayersFilters = {
      search: this.searchFilter().trim() || null,
      position: this.positionFilter() || null,
    };

    this.loadingState.set('loading');
    this.error.set(null);

    this.getPlayersUC.execute(activeFilters).subscribe({
      next: (players) => {
        this.players.set(players);
        this.loadingState.set('loaded');
      },
      error: (err) => {
        this.error.set(err instanceof Error ? err.message : String(err));
        this.loadingState.set('error');
      },
    });
  }

  loadPlayerById(id: string): void {
    this.detailLoadingState.set('loading');
    this.clearFeedback();

    this.getPlayerUC.execute(id).subscribe({
      next: (player) => {
        this.selectedPlayer.set(player);
        this.detailLoadingState.set('loaded');
      },
      error: (err) => {
        this.selectedPlayer.set(null);
        this.error.set(err instanceof Error ? err.message : String(err));
        this.detailLoadingState.set('error');
      },
    });
  }

  async createPlayer(
    payload: CreatePlayerPayload
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    try {
      const created = await firstValueFrom(this.createPlayerUC.execute(payload));
      this.players.update((current) => [...current, created]);
      const display =
        created.knownName ?? `${created.firstName} ${created.lastName}`;
      this.successMessage.set(`Jugador "${display}" registrado correctamente.`);
      return;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo registrar el jugador.';
      this.error.set(message);
      return { kind: 'serverError', message };
    }
  }

  async updatePlayer(
    id: string,
    payload: UpdatePlayerPayload
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    try {
      const updated = await firstValueFrom(
        this.updatePlayerUC.execute(id, payload)
      );
      this.players.update((current) =>
        current.map((item) => (item.id === id ? updated : item))
      );
      if (this.selectedPlayer()?.id === id) {
        this.selectedPlayer.set(updated);
      }
      const display =
        updated.knownName ?? `${updated.firstName} ${updated.lastName}`;
      this.successMessage.set(`Jugador "${display}" actualizado correctamente.`);
      return;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo actualizar el jugador.';
      this.error.set(message);
      return { kind: 'serverError', message };
    }
  }
}
