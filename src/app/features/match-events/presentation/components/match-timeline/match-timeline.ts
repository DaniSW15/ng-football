import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { Player } from '@players/domain/player-model';
import { getPlayerDisplayName } from '@players/domain/player-labels.utils';
import { Team } from '@teams/domain/team.model';
import { MatchEvent } from '@match-events/domain/match-event-model';
import {
  formatEventDetailEntries,
  formatMatchMinute,
  getEventTypeIcon,
  getEventTypeLabel,
} from '@match-events/domain/match-event-labels.utils';

@Component({
  selector: 'app-match-timeline',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './match-timeline.html',
  styleUrl: './match-timeline.scss',
})
export class MatchTimeline {
  readonly events = input.required<MatchEvent[]>();
  readonly teamById = input.required<Map<string, Team>>();
  readonly playerById = input.required<Map<string, Player>>();
  readonly loading = input(false);
  readonly mutating = input(false);
  readonly canDelete = input(true);

  readonly deleteEvent = output<string>();

  protected readonly getIcon = getEventTypeIcon;
  protected readonly getLabel = getEventTypeLabel;
  protected readonly formatMinute = formatMatchMinute;
  protected readonly getDetailEntries = formatEventDetailEntries;

  getTeamName(teamId: string | null): string | null {
    if (!teamId) {
      return null;
    }
    return this.teamById().get(teamId)?.name ?? teamId;
  }

  getPlayerName(playerId: string | null): string | null {
    if (!playerId) {
      return null;
    }
    const player = this.playerById().get(playerId);
    return player ? getPlayerDisplayName(player) : playerId;
  }

  onDelete(eventId: string): void {
    this.deleteEvent.emit(eventId);
  }
}
