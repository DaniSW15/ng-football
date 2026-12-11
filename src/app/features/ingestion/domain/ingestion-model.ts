export const INGESTION_SOURCES = ['sports_data_api', 'mock', 'manual'] as const;

export const INGESTION_ENTITY_TYPES = ['fixtures', 'match_result', 'roster'] as const;

export const INGESTION_STATUSES = ['pending', 'running', 'completed', 'failed'] as const;

export type IngestionSource = (typeof INGESTION_SOURCES)[number];
export type IngestionEntityType = (typeof INGESTION_ENTITY_TYPES)[number];
export type IngestionStatus = (typeof INGESTION_STATUSES)[number];

/** Trabajo de ingesta de datos deportivos */
export interface IngestionJob {
  readonly id: string;
  readonly entityType: IngestionEntityType | string;
  readonly source: IngestionSource | string;
  readonly status: IngestionStatus | string;
  readonly recordsProcessed: number;
  readonly errorMessage: string | null;
  readonly contextMetadata: Record<string, unknown>;
  readonly startedAt: string;
  readonly finishedAt: string | null;
}

export interface IngestSeasonFixturesPayload {
  readonly seasonId: string;
  readonly source: IngestionSource;
}

export interface IngestMatchResultPayload {
  readonly matchId: string;
  readonly source: IngestionSource;
}

export interface IngestFixturesFormModel {
  readonly seasonId: string;
  readonly source: IngestionSource;
}

export interface IngestMatchResultFormModel {
  readonly matchId: string;
  readonly source: IngestionSource;
}

export interface JobLookupFormModel {
  readonly jobId: string;
}
