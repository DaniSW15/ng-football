import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Player } from '@players/domain/player-model';
import { formatCalendarDate } from '@players/domain/player-date.utils';
import {
  getPlayerDisplayName,
  getPositionLabel,
  getPreferredFootLabel,
} from '@players/domain/player-labels.utils';

@Component({
  selector: 'app-player-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './player-card.html',
  styleUrl: './player-card.scss',
})
export class PlayerCard {
  readonly player = input.required<Player>();

  getDisplayName(): string {
    return getPlayerDisplayName(this.player());
  }

  getPositionText(): string {
    return getPositionLabel(this.player().primaryPosition);
  }

  getFootText(): string | null {
    const foot = this.player().preferredFoot;
    return foot ? getPreferredFootLabel(foot) : null;
  }

  formatBirthDate(isoDate: string): string {
    return formatCalendarDate(isoDate);
  }
}
