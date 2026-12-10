import { Component, computed, inject, OnInit } from '@angular/core';
import { AccessControlService } from '@core';
import { EmptyState, ErrorMessage, PageHeader, ReadonlyNotice } from '@shared';
import { CreateRosterPayload, UpdateRosterPayload } from '@rosters/domain/roster-model';
import { RosterCard } from '@rosters/presentation/components/roster-card/roster-card';
import { RosterForm } from '@rosters/presentation/components/roster-form/roster-form';
import { RostersStore } from '@rosters/presentation/state/rosters-store';

@Component({
  selector: 'app-roster-list',
  standalone: true,
  imports: [RosterCard, RosterForm, PageHeader, EmptyState, ErrorMessage, ReadonlyNotice],
  templateUrl: './roster-list.html',
  styleUrl: './roster-list.scss',
})
export class RosterList implements OnInit {
  protected readonly store = inject(RostersStore);
  private readonly access = inject(AccessControlService);
  readonly canWritePlayers = computed(() => this.access.hasPermission('players:write'));

  readonly createMembershipHandler = (
    payload: CreateRosterPayload,
  ): Promise<{ kind: string; message: string } | void> => {
    return this.store.createMembership(payload);
  };

  readonly closeMembershipHandler = (
    membershipId: string,
    payload: UpdateRosterPayload,
  ): Promise<{ kind: string; message: string } | void> => {
    return this.store.closeMembership(membershipId, payload);
  };

  ngOnInit(): void {
    this.store.loadReferenceData();
  }

  onCompetitionChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.store.selectCompetition(target.value);
  }

  onSeasonChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.store.selectSeason(target.value);
  }

  onTeamChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.store.selectTeam(target.value);
  }
}

export { RosterList as RosterListPage };
