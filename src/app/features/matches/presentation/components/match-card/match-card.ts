import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Team } from '@teams/domain/team.model';
import { Match } from '@matches/domain/match-model';
import { getMatchStatusLabel } from '@matches/domain/match-labels.utils';

@Component({
  selector: 'app-match-card',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './match-card.html',
  styleUrl: './match-card.scss',
})
export class MatchCard {
  readonly match = input.required<Match>();
  readonly teamById = input<ReadonlyMap<string, Team>>(new Map());

  getTeamName(teamId: string): string {
    return this.teamById().get(teamId)?.name ?? teamId;
  }

  getStatusText(): string {
    return getMatchStatusLabel(this.match().status);
  }
}
