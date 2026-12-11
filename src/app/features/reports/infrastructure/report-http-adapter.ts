import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { ReportFormat } from '@reports/domain/report-model';
import { ReportRepository } from '@reports/domain/report-repository';

/**
 * Adaptador HTTP para /api/v1/reports con negociación por query param `format`.
 */
@Service({ autoProvided: false })
export class ReportHttpAdapter extends ReportRepository {
  private readonly http = inject(HttpClient);

  override getPlayerReport(
    playerId: string,
    format: ReportFormat = 'markdown',
  ): Observable<string> {
    return this.fetchReportText(`/reports/players/${playerId}`, format);
  }

  override getMatchReport(matchId: string, format: ReportFormat = 'markdown'): Observable<string> {
    return this.fetchReportText(`/reports/matches/${matchId}`, format);
  }

  override getAgentSessionReport(
    sessionId: string,
    format: ReportFormat = 'markdown',
  ): Observable<string> {
    return this.fetchReportText(`/reports/agents/sessions/${sessionId}`, format);
  }

  private fetchReportText(path: string, format: ReportFormat): Observable<string> {
    const params = new HttpParams().set('format', format);
    return this.http.get(path, { params, responseType: 'text' });
  }
}
