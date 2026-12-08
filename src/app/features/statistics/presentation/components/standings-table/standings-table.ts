import { Component, input, output } from '@angular/core';
import { Team } from '@teams/domain/team.model';
import { StandingRow } from '@statistics/domain/statistics-model';

@Component({
  selector: 'app-standings-table',
  standalone: true,
  templateUrl: './standings-table.html',
  styleUrl: './standings-table.scss',
})
export class StandingsTable {
  readonly rows = input.required<StandingRow[]>();
  readonly teamById = input.required<Map<string, Team>>();
  readonly selectedTeamId = input<string | null>(null);

  readonly teamSelected = output<string>();

  getTeamName(teamId: string): string {
    return this.teamById().get(teamId)?.name ?? teamId;
  }

  onSelectTeam(teamId: string): void {
    this.teamSelected.emit(teamId);
  }
}
