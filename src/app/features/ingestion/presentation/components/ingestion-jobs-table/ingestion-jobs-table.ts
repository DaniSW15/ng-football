import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { EmptyState } from '@shared';
import { IngestionJob } from '@ingestion/domain/ingestion-model';
import {
  getIngestionEntityTypeLabel,
  getIngestionSourceLabel,
  getIngestionStatusLabel,
} from '@ingestion/domain/ingestion-labels.utils';

@Component({
  selector: 'app-ingestion-jobs-table',
  standalone: true,
  imports: [DatePipe, EmptyState],
  templateUrl: './ingestion-jobs-table.html',
  styleUrl: './ingestion-jobs-table.scss',
})
export class IngestionJobsTable {
  readonly jobs = input<IngestionJob[]>([]);
  readonly selectedJobId = input<string | null>(null);
  readonly limit = input(20);
  readonly isLoading = input(false);

  readonly jobSelected = output<string>();
  readonly limitChanged = output<number>();
  readonly refreshRequested = output<void>();

  readonly limitOptions = [10, 20, 50, 100];

  protected readonly getEntityTypeLabel = getIngestionEntityTypeLabel;
  protected readonly getSourceLabel = getIngestionSourceLabel;
  protected readonly getStatusLabel = getIngestionStatusLabel;

  onLimitChange(event: Event): void {
    const val = Number((event.target as HTMLSelectElement).value);
    if (!Number.isNaN(val)) {
      this.limitChanged.emit(val);
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'running':
        return '🔄';
      case 'completed':
        return '✅';
      case 'failed':
        return '❌';
      default:
        return '•';
    }
  }
}
