import { Component, inject, OnInit } from '@angular/core';
import { ErrorMessage, PageHeader } from '@shared';
import {
  IngestMatchResultPayload,
  IngestSeasonFixturesPayload,
} from '@ingestion/domain/ingestion-model';
import { IngestionStore } from '@ingestion/presentation/state/ingestion-store';
import { IngestionTriggerForms } from '@ingestion/presentation/components/ingestion-trigger-forms/ingestion-trigger-forms';
import { IngestionJobsTable } from '@ingestion/presentation/components/ingestion-jobs-table/ingestion-jobs-table';
import { IngestionJobDetailCard } from '@ingestion/presentation/components/ingestion-job-detail-card/ingestion-job-detail-card';

@Component({
  selector: 'app-ingestion-page',
  standalone: true,
  imports: [
    PageHeader,
    ErrorMessage,
    IngestionTriggerForms,
    IngestionJobsTable,
    IngestionJobDetailCard,
  ],
  templateUrl: './ingestion-page.html',
  styleUrl: './ingestion-page.scss',
})
export class IngestionPage implements OnInit {
  protected readonly store = inject(IngestionStore);

  readonly triggerFixturesHandler = (payload: IngestSeasonFixturesPayload) =>
    this.store.triggerSeasonFixtures(payload);

  readonly triggerMatchResultHandler = (payload: IngestMatchResultPayload) =>
    this.store.triggerMatchResult(payload);

  ngOnInit(): void {
    this.store.loadReferenceData();
  }
}
