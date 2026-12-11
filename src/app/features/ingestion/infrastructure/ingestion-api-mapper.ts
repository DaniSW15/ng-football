import { IngestionJob, IngestionSource } from '@ingestion/domain/ingestion-model';
import { IngestionJobResponseDto, TriggerIngestionRequestDto } from './dtos/ingestion-api-dto';

/** Mapeador bidireccional entre DTOs de ingesta y entidades de dominio */
export class IngestionApiMapper {
  static toDomain(dto: IngestionJobResponseDto): IngestionJob {
    return {
      id: dto.id,
      entityType: dto.entity_type,
      source: dto.source,
      status: dto.status,
      recordsProcessed: dto.records_processed,
      errorMessage: dto.error_message,
      contextMetadata: { ...(dto.context_metadata ?? {}) },
      startedAt: dto.started_at,
      finishedAt: dto.finished_at,
    };
  }

  static toTriggerDto(source: IngestionSource): TriggerIngestionRequestDto {
    return { source };
  }
}
