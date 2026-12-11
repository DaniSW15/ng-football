import { Observable } from 'rxjs';
import { ReportFormat } from './report-model';

/** Puerto de dominio para negociación y obtención de dossiers ejecutivos */
export abstract class ReportRepository {
  abstract getPlayerReport(playerId: string, format?: ReportFormat): Observable<string>;
  abstract getMatchReport(matchId: string, format?: ReportFormat): Observable<string>;
  abstract getAgentSessionReport(sessionId: string, format?: ReportFormat): Observable<string>;
}
