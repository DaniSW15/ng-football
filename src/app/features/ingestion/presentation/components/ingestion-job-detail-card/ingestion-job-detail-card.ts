import { DatePipe, JsonPipe } from '@angular/common';
import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { EmptyState, ErrorMessage, focusFirstInvalidControl } from '@shared';
import { IngestionJob, JobLookupFormModel } from '@ingestion/domain/ingestion-model';
import {
  getIngestionEntityTypeLabel,
  getIngestionSourceLabel,
  getIngestionStatusLabel,
} from '@ingestion/domain/ingestion-labels.utils';
import { jobLookupSchema } from '@ingestion/presentation/schemas/ingestion.schema';

@Component({
  selector: 'app-ingestion-job-detail-card',
  standalone: true,
  imports: [DatePipe, JsonPipe, FormField, FormRoot, EmptyState, ErrorMessage],
  templateUrl: './ingestion-job-detail-card.html',
  styleUrl: './ingestion-job-detail-card.scss',
})
export class IngestionJobDetailCard {
  readonly selectedJob = input<IngestionJob | null>(null);
  readonly isDetailLoading = input(false);
  readonly isPolling = input(false);
  readonly detailError = input<string | null>(null);

  readonly lookupSubmitted = output<string>();
  readonly refreshJob = output<string>();
  readonly stopPolling = output<void>();

  protected readonly getEntityTypeLabel = getIngestionEntityTypeLabel;
  protected readonly getSourceLabel = getIngestionSourceLabel;
  protected readonly getStatusLabel = getIngestionStatusLabel;

  private readonly lookupFormEl = viewChild<ElementRef<HTMLFormElement>>('lookupFormEl');

  readonly lookupModel = signal<JobLookupFormModel>({
    jobId: '',
  });

  readonly lookupForm = form(this.lookupModel, jobLookupSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        this.lookupSubmitted.emit(val.jobId.trim());
        field().reset();
      },
      onInvalid: () => focusFirstInvalidControl(this.lookupFormEl()),
    },
  });

  readonly hasContextMetadata = computed(() => {
    const job = this.selectedJob();
    return Boolean(job && Object.keys(job.contextMetadata).length > 0);
  });
}
