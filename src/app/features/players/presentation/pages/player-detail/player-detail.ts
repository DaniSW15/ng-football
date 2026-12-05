import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ErrorMessage, PageHeader } from '@shared';
import { UpdatePlayerPayload } from '@players/domain/player-model';
import { formatCalendarDate } from '@players/domain/player-date.utils';
import {
  getPlayerDisplayName,
  getPositionLabel,
  getPreferredFootLabel,
} from '@players/domain/player-labels.utils';
import { PlayerForm } from '@players/presentation/components/player-form/player-form';
import { PlayersStore } from '@players/presentation/state/players-store';

@Component({
  selector: 'app-player-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, PageHeader, ErrorMessage, PlayerForm],
  templateUrl: './player-detail.html',
  styleUrl: './player-detail.scss',
})
export class PlayerDetailPage implements OnInit {
  protected readonly store = inject(PlayersStore);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly editing = signal(false);

  readonly updatePlayerHandler = async (
    id: string,
    payload: UpdatePlayerPayload
  ): Promise<{ kind: string; message: string } | void> => {
    const error = await this.store.updatePlayer(id, payload);
    if (!error) {
      this.editing.set(false);
    }
    return error;
  };

  ngOnInit(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const playerId = params.get('playerId');
        if (playerId) {
          this.editing.set(false);
          this.store.loadPlayerById(playerId);
        }
      });
  }

  getDisplayName(): string {
    const player = this.store.selectedPlayer();
    return player ? getPlayerDisplayName(player) : 'Perfil de Jugador';
  }

  getPositionText(): string {
    const player = this.store.selectedPlayer();
    return player ? getPositionLabel(player.primaryPosition) : '';
  }

  getFootText(): string {
    const foot = this.store.selectedPlayer()?.preferredFoot;
    return foot ? getPreferredFootLabel(foot) : 'No especificado';
  }

  formatBirthDate(isoDate: string): string {
    return formatCalendarDate(isoDate);
  }

  startEdit(): void {
    this.store.clearFeedback();
    this.editing.set(true);
  }

  cancelEdit(): void {
    this.editing.set(false);
  }
}
