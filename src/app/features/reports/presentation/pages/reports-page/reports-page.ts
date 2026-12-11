import { Component, inject, OnInit } from '@angular/core';
import { ErrorMessage, PageHeader } from '@shared';
import { ReportsStore } from '@reports/presentation/state/reports-store';
import { ReportSelectorPanel } from '@reports/presentation/components/report-selector-panel/report-selector-panel';
import { ReportPreviewPanel } from '@reports/presentation/components/report-preview-panel/report-preview-panel';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [PageHeader, ErrorMessage, ReportSelectorPanel, ReportPreviewPanel],
  templateUrl: './reports-page.html',
  styleUrl: './reports-page.scss',
})
export class ReportsPage implements OnInit {
  protected readonly store = inject(ReportsStore);

  ngOnInit(): void {
    this.store.loadReferenceData();
  }
}
