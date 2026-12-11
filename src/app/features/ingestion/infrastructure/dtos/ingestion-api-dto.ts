import { IngestionSource } from '@ingestion/domain/ingestion-model';

/** DTO de petición para POST /ingestion/seasons/{id}/fixtures y /matches/{id}/result */
export interface TriggerIngestionRequestDto {
  readonly source: IngestionSource;
}

/** DTO de respuesta IngestionJobResponse */
export interface IngestionJobResponseDto {
  readonly id: string;
  readonly entity_type: string;
  readonly source: string;
  readonly status: string;
  readonly records_processed: number;
  readonly error_message: string | null;
  readonly context_metadata: Record<string, unknown>;
  readonly started_at: string;
  readonly finished_at: string | null;
}
