import { IngestionEntityType, IngestionSource, IngestionStatus } from './ingestion-model';

const SOURCE_LABELS: Record<IngestionSource, string> = {
  sports_data_api: 'Sports Data API',
  mock: 'Mock (Simulación)',
  manual: 'Manual',
};

const ENTITY_TYPE_LABELS: Record<IngestionEntityType, string> = {
  fixtures: 'Calendario / Fixtures',
  match_result: 'Resultado del partido',
  roster: 'Plantilla / Roster',
};

const STATUS_LABELS: Record<IngestionStatus, string> = {
  pending: 'Pendiente',
  running: 'En ejecución',
  completed: 'Completado',
  failed: 'Fallido',
};

export function getIngestionSourceLabel(source: string): string {
  return SOURCE_LABELS[source as IngestionSource] ?? source;
}

export function getIngestionEntityTypeLabel(type: string): string {
  return ENTITY_TYPE_LABELS[type as IngestionEntityType] ?? type;
}

export function getIngestionStatusLabel(status: string): string {
  return STATUS_LABELS[status as IngestionStatus] ?? status;
}

export function isTerminalIngestionStatus(status: string): boolean {
  return status === 'completed' || status === 'failed';
}
