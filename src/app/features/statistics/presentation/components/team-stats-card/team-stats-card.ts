import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { ErrorMessage } from '@shared';
import { TeamSeasonStats } from '@statistics/domain/statistics-model';

@Component({
  selector: 'app-team-stats-card',
  standalone: true,
  imports: [DecimalPipe, ErrorMessage],
  templateUrl: './team-stats-card.html',
  styleUrl: './team-stats-card.scss',
})
export class TeamStatsCard {
  readonly stats = input<TeamSeasonStats | null>(null);
  readonly teamName = input<string>('');
  readonly loading = input<boolean>(false);
  readonly error = input<string | null>(null);
}
