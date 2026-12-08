import { Component, computed, inject, OnInit } from '@angular/core';
import { EmptyState, ErrorMessage, PageHeader } from '@shared';
import { StatisticsStore } from '@statistics/presentation/state/statistics-store';
import { StandingsTable } from '@statistics/presentation/components/standings-table/standings-table';
import { TeamStatsCard } from '@statistics/presentation/components/team-stats-card/team-stats-card';

@Component({
  selector: 'app-statistics-page',
  standalone: true,
  imports: [PageHeader, ErrorMessage, EmptyState, StandingsTable, TeamStatsCard],
  templateUrl: './statistics-page.html',
  styleUrl: './statistics-page.scss',
})
export class StatisticsPage implements OnInit {
  protected readonly store = inject(StatisticsStore);

  readonly selectedTeamName = computed(() => {
    const teamId = this.store.selectedTeamId();
    if (!teamId) {
      return '';
    }
    return this.store.teamById().get(teamId)?.name ?? teamId;
  });

  ngOnInit(): void {
    this.store.loadReferenceData();
  }

  onCompetitionChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.store.selectCompetition(value);
  }

  onSeasonChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.store.selectSeason(value);
  }

  onTeamChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.store.selectTeam(value);
  }
}
