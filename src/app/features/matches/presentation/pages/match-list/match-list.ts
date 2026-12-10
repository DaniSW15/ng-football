import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AccessControlService } from '@core';
import { EmptyState, ErrorMessage, PageHeader, ReadonlyNotice } from '@shared';
import { MATCH_STATUSES, MatchStatus, ScheduleMatchPayload } from '@matches/domain/match-model';
import { getMatchStatusLabel } from '@matches/domain/match-labels.utils';
import { MatchCard } from '@matches/presentation/components/match-card/match-card';
import { MatchForm } from '@matches/presentation/components/match-form/match-form';
import { MatchesStore } from '@matches/presentation/state/matches-store';

@Component({
  selector: 'app-match-list',
  standalone: true,
  imports: [MatchCard, MatchForm, PageHeader, EmptyState, ErrorMessage, ReadonlyNotice],
  templateUrl: './match-list.html',
  styleUrl: './match-list.scss',
})
export class MatchList implements OnInit {
  protected readonly store = inject(MatchesStore);
  private readonly access = inject(AccessControlService);
  readonly canWriteMatches = computed(() => this.access.hasPermission('matches:write'));
  readonly statuses = MATCH_STATUSES;

  readonly statusDraft = signal<'' | MatchStatus>('');
  readonly matchdayDraft = signal<string>('');

  readonly scheduleMatchHandler = (
    payload: ScheduleMatchPayload,
  ): Promise<{ kind: string; message: string } | void> => {
    return this.store.scheduleMatch(payload);
  };

  ngOnInit(): void {
    this.store.loadReferenceData();
  }

  getStatusText(status: MatchStatus): string {
    return getMatchStatusLabel(status);
  }

  onCompetitionChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.store.selectCompetition(target.value);
  }

  onSeasonChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.store.selectSeason(target.value);
  }

  onStatusChange(event: Event): void {
    this.statusDraft.set((event.target as HTMLSelectElement).value as '' | MatchStatus);
  }

  onMatchdayInput(event: Event): void {
    this.matchdayDraft.set((event.target as HTMLInputElement).value);
  }

  onFilterSubmit(event: SubmitEvent): void {
    event.preventDefault();
    const rawDay = this.matchdayDraft().trim();
    const parsedDay = /^\d+$/.test(rawDay) && Number(rawDay) > 0 ? Number(rawDay) : null;
    this.store.setFilters(this.statusDraft(), parsedDay);
  }

  onClearFilters(): void {
    this.statusDraft.set('');
    this.matchdayDraft.set('');
    this.store.setFilters('', null);
  }
}

export { MatchList as MatchListPage };
