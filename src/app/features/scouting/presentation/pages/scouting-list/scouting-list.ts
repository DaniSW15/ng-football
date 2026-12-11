import { Component, inject, OnInit } from '@angular/core';
import { EmptyState, ErrorMessage, PageHeader } from '@shared';
import { CreateScoutingReportPayload } from '@scouting/domain/scouting-model';
import { ScoutingSearchBar } from '@scouting/presentation/components/scouting-search-bar/scouting-search-bar';
import { ScoutingReportForm } from '@scouting/presentation/components/scouting-report-form/scouting-report-form';
import { ScoutingReportCard } from '@scouting/presentation/components/scouting-report-card/scouting-report-card';
import { ScoutingStore } from '@scouting/presentation/state/scouting-store';

@Component({
  selector: 'app-scouting-list',
  standalone: true,
  imports: [
    PageHeader,
    ErrorMessage,
    EmptyState,
    ScoutingSearchBar,
    ScoutingReportForm,
    ScoutingReportCard,
  ],
  templateUrl: './scouting-list.html',
  styleUrl: './scouting-list.scss',
})
export class ScoutingListPage implements OnInit {
  protected readonly store = inject(ScoutingStore);
  readonly limitOptions = [20, 50, 100];

  readonly createReportHandler = (payload: CreateScoutingReportPayload) =>
    this.store.createReport(payload);

  ngOnInit(): void {
    this.store.loadReferencePlayers();
  }

  onLimitChange(event: Event): void {
    const val = Number((event.target as HTMLSelectElement).value);
    if (!Number.isNaN(val)) {
      this.store.setLimit(val);
    }
  }
}
