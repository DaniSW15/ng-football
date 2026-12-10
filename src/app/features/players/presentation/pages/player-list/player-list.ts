import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AccessControlService } from '@core';
import { EmptyState, ErrorMessage, PageHeader, ReadonlyNotice } from '@shared';
import {
  CreatePlayerPayload,
  PRIMARY_POSITIONS,
  PrimaryPosition,
} from '@players/domain/player-model';
import { getPositionLabel } from '@players/domain/player-labels.utils';
import { PlayerCard } from '@players/presentation/components/player-card/player-card';
import { PlayerForm } from '@players/presentation/components/player-form/player-form';
import { PlayersStore } from '@players/presentation/state/players-store';

@Component({
  selector: 'app-player-list',
  standalone: true,
  imports: [PlayerCard, PlayerForm, PageHeader, EmptyState, ErrorMessage, ReadonlyNotice],
  templateUrl: './player-list.html',
  styleUrl: './player-list.scss',
})
export class PlayerList implements OnInit {
  protected readonly store = inject(PlayersStore);
  private readonly access = inject(AccessControlService);
  readonly canWritePlayers = computed(() => this.access.hasPermission('players:write'));
  readonly positions = PRIMARY_POSITIONS;

  readonly searchDraft = signal('');
  readonly positionDraft = signal<'' | PrimaryPosition>('');

  readonly createPlayerHandler = (
    payload: CreatePlayerPayload,
  ): Promise<{ kind: string; message: string } | void> => {
    return this.store.createPlayer(payload);
  };

  ngOnInit(): void {
    this.store.loadPlayers();
  }

  getPositionText(pos: PrimaryPosition): string {
    return getPositionLabel(pos);
  }

  onSearchInput(event: Event): void {
    this.searchDraft.set((event.target as HTMLInputElement).value);
  }

  onPositionChange(event: Event): void {
    this.positionDraft.set((event.target as HTMLSelectElement).value as '' | PrimaryPosition);
  }

  onFilterSubmit(event: SubmitEvent): void {
    event.preventDefault();
    this.store.loadPlayers({
      search: this.searchDraft().trim() || null,
      position: this.positionDraft() || null,
    });
  }

  onClearFilters(): void {
    this.searchDraft.set('');
    this.positionDraft.set('');
    this.store.loadPlayers({ search: null, position: null });
  }
}

export { PlayerList as PlayerListPage };
