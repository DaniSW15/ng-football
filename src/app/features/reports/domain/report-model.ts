export const REPORT_FORMATS = ['markdown', 'html', 'json'] as const;
export const REPORT_SUBJECT_TYPES = ['player', 'match', 'agent_session'] as const;

export type ReportFormat = (typeof REPORT_FORMATS)[number];
export type ReportSubjectType = (typeof REPORT_SUBJECT_TYPES)[number];

/** Parámetros de consulta de un informe en /api/v1/reports */
export interface ReportQuery {
  readonly subjectType: ReportSubjectType;
  readonly targetId: string;
  readonly format: ReportFormat;
}

/** Documento de dossier generado por la API */
export interface GeneratedReport {
  readonly subjectType: ReportSubjectType;
  readonly targetId: string;
  readonly format: ReportFormat;
  readonly rawContent: string;
  readonly parsedJson: Record<string, unknown> | null;
  readonly generatedAt: string;
}

/** Modelo Signal Forms para solicitar un informe */
export interface ReportTargetFormModel {
  readonly targetId: string;
  readonly format: ReportFormat;
}
