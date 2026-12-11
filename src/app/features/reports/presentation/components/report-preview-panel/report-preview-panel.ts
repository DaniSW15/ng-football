import { DatePipe, JsonPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, input, output, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { EmptyState } from '@shared';
import { GeneratedReport, REPORT_FORMATS, ReportFormat } from '@reports/domain/report-model';
import {
  buildReportFilename,
  getReportFormatLabel,
  getReportFormatMimeType,
  getReportSubjectLabel,
  sanitizeHtmlDocumentForIframe,
} from '@reports/domain/report-labels.utils';

interface SummaryEntry {
  readonly label: string;
  readonly value: string;
}

@Component({
  selector: 'app-report-preview-panel',
  standalone: true,
  imports: [DatePipe, JsonPipe, EmptyState],
  templateUrl: './report-preview-panel.html',
  styleUrl: './report-preview-panel.scss',
})
export class ReportPreviewPanel {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly destroyRef = inject(DestroyRef);

  readonly report = input<GeneratedReport | null>(null);
  readonly isGenerating = input(false);

  readonly formatChanged = output<ReportFormat>();

  readonly copied = signal(false);
  protected readonly formats = REPORT_FORMATS;
  protected readonly getFormatLabel = getReportFormatLabel;
  protected readonly getSubjectLabel = getReportSubjectLabel;

  private copyTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.copyTimer !== null) {
        clearTimeout(this.copyTimer);
      }
    });
  }

  readonly safeHtmlSrcdoc = computed<SafeHtml | null>(() => {
    const current = this.report();
    if (!current || current.format !== 'html') {
      return null;
    }
    const cleanDoc = sanitizeHtmlDocumentForIframe(current.rawContent);
    return this.sanitizer.bypassSecurityTrustHtml(cleanDoc);
  });

  readonly jsonSummaryEntries = computed<SummaryEntry[]>(() => {
    const data = this.report()?.parsedJson;
    if (!data) {
      return [];
    }

    const entries: SummaryEntry[] = [];
    const player = data['player'] as Record<string, unknown> | undefined;
    if (player && typeof player === 'object') {
      entries.push(
        { label: 'Jugador', value: String(player['name'] ?? '—') },
        { label: 'Posición', value: String(player['position'] ?? '—') },
        { label: 'Club', value: String(player['team_name'] ?? 'Sin club') },
      );
      return entries;
    }

    const match = data['match'] as Record<string, unknown> | undefined;
    if (match && typeof match === 'object') {
      const score = match['score'] as { home?: number; away?: number } | undefined;
      entries.push(
        {
          label: 'Encuentro',
          value: `${String(match['home_team'] ?? 'Local')} vs ${String(match['away_team'] ?? 'Visitante')}`,
        },
        {
          label: 'Marcador',
          value: score ? `${score.home ?? 0} : ${score.away ?? 0}` : '0 : 0',
        },
        { label: 'Estado', value: String(match['status'] ?? '—') },
      );
      return entries;
    }

    const session = data['session'] as Record<string, unknown> | undefined;
    if (session && typeof session === 'object') {
      entries.push(
        { label: 'Sesión', value: String(session['title'] ?? '—') },
        { label: 'Especialista', value: String(session['agent_name'] ?? '—') },
        { label: 'Tokens totales', value: String(session['total_tokens'] ?? 0) },
      );
    }

    return entries;
  });

  async copyContent(): Promise<void> {
    const current = this.report();
    if (!current || typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      return;
    }
    await navigator.clipboard.writeText(current.rawContent);
    this.copied.set(true);
    if (this.copyTimer !== null) {
      clearTimeout(this.copyTimer);
    }
    this.copyTimer = setTimeout(() => this.copied.set(false), 2000);
  }

  downloadReport(): void {
    const current = this.report();
    if (!current || typeof document === 'undefined' || typeof URL === 'undefined') {
      return;
    }

    const blob = new Blob([current.rawContent], {
      type: getReportFormatMimeType(current.format),
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = buildReportFilename(current.subjectType, current.targetId, current.format);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }
}
