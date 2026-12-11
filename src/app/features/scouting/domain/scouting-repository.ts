import { Observable } from 'rxjs';
import {
  CreateScoutingReportPayload,
  ScoredScoutingReport,
  ScoutingReport,
  SearchScoutingReportsPayload,
} from './scouting-model';

/** Puerto de dominio para informes de scouting y búsqueda semántica RAG */
export abstract class ScoutingRepository {
  abstract getReports(limit?: number): Observable<ScoutingReport[]>;
  abstract getReportById(reportId: string): Observable<ScoutingReport>;
  abstract createReport(payload: CreateScoutingReportPayload): Observable<ScoutingReport>;
  abstract searchReports(payload: SearchScoutingReportsPayload): Observable<ScoredScoutingReport[]>;
}
