import { Component, computed, inject, OnInit } from '@angular/core';
import { AccessControlService } from '@core';
import { TeamsStore } from '@teams/presentation/state/teams-store';
import { TeamCard } from '@teams/presentation/components/team-card/team-card';
import { TeamForm } from '@teams/presentation/components/team-form/team-form';
import { CreateTeamPayload, RenameTeamPayload } from '@teams/domain/team.model';
import { PageHeader, EmptyState, ErrorMessage, ReadonlyNotice } from '@shared';

@Component({
  selector: 'app-team-list',
  standalone: true,
  imports: [TeamCard, TeamForm, PageHeader, EmptyState, ErrorMessage, ReadonlyNotice],
  templateUrl: './team-list.page.html',
  styles: [
    `
      .team-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1rem;
      }
      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 1.5rem 1.25rem 2.5rem;
      }
      .badge {
        display: inline-flex;
        align-items: center;
        background: var(--ngf-accent-soft, rgba(16, 185, 129, 0.14));
        border: 1px solid rgba(52, 211, 153, 0.4);
        color: var(--ngf-accent, #34d399);
        padding: 0.3rem 0.72rem;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 700;
      }
      .success-box {
        padding: 0.75rem 1rem;
        background: var(--ngf-accent-soft, rgba(16, 185, 129, 0.16));
        border: 1px solid rgba(52, 211, 153, 0.45);
        border-radius: 10px;
        color: #a7f3d0;
        margin-block-end: 1rem;
        font-weight: 600;
      }
    `,
  ],
})
export class TeamListPage implements OnInit {
  protected readonly store = inject(TeamsStore);
  private readonly access = inject(AccessControlService);
  readonly canWriteTeams = computed(() => this.access.hasPermission('teams:write'));

  readonly createTeamHandler = (
    payload: CreateTeamPayload,
  ): Promise<{ kind: string; message: string } | void> => {
    return this.store.createTeam(payload);
  };

  readonly renameTeamHandler = (
    id: string,
    payload: RenameTeamPayload,
  ): Promise<{ kind: string; message: string } | void> => {
    return this.store.renameTeam(id, payload);
  };

  ngOnInit(): void {
    this.store.loadTeams();
  }

  onDeleteTeam(id: string): void {
    this.store.deleteTeam(id);
  }
}
