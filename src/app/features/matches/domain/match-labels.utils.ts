import { MatchStatus } from './match-model';

const MATCH_STATUS_LABELS: Record<MatchStatus, string> = {
  scheduled: 'Programado',
  live: 'En vivo',
  finished: 'Finalizado',
  postponed: 'Aplazado',
  cancelled: 'Cancelado',
  suspended: 'Suspendido',
};

export function getMatchStatusLabel(status: MatchStatus): string {
  return MATCH_STATUS_LABELS[status] ?? status;
}

/**
 * Convierte un valor de `<input type="datetime-local">` a ISO 8601 UTC.
 */
export function toIsoUtcDatetime(localValue: string): string {
  const parsed = new Date(localValue);
  if (Number.isNaN(parsed.getTime())) {
    return localValue;
  }
  return parsed.toISOString();
}

/**
 * Convierte un ISO datetime a formato local `YYYY-MM-DDTHH:mm` para `<input type="datetime-local">`.
 */
export function toLocalDatetimeInputValue(isoDatetime: string): string {
  const parsed = new Date(isoDatetime);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  const hours = String(parsed.getHours()).padStart(2, '0');
  const minutes = String(parsed.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
