import { Component, computed, inject, OnInit } from '@angular/core';
import { AccessControlService } from '@core';
import { CompetitionsStore } from '@competitions/presentation/state/competitions-store';
import { CreateCompetitionPayload } from '@competitions/domain/competition-model';
import { EmptyState, ErrorMessage, PageHeader, ReadonlyNotice } from '@shared';
import { CompetitionCard } from '@competitions/presentation/components/competition-card/competition-card';
import { CompetitionForm } from '@competitions/presentation/components/competition-form/competition-form';

@Component({
  selector: 'app-competition-list',
  standalone: true,
  imports: [CompetitionCard, CompetitionForm, PageHeader, EmptyState, ErrorMessage, ReadonlyNotice],
  templateUrl: './competition-list.html',
  styleUrl: './competition-list.scss',
})
export class CompetitionListPage implements OnInit {
  protected readonly store = inject(CompetitionsStore);
  private readonly access = inject(AccessControlService);
  readonly canWriteCompetitions = computed(() => this.access.hasPermission('competitions:write'));

  ngOnInit(): void {
    this.store.loadCompetitions();
  }

  onCompetitionCreated(payload: CreateCompetitionPayload): void {
    this.store.createCompetition(payload);
  }

  onDeleteCompetition(id: string): void {
    this.store.deleteCompetition(id);
  }
}
