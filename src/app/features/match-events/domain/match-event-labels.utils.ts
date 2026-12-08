import { EventType, MatchEvent } from './match-event-model';

const EVENT_TYPE_LABELS: Record<EventType, string> = {
  goal: 'Gol',
  penalty_goal: 'Gol de penalti',
  own_goal: 'Autogol',
  yellow_card: 'Tarjeta amarilla',
  red_card: 'Tarjeta roja',
  substitution: 'Sustitución',
  var_decision: 'Decisión VAR',
};

const EVENT_TYPE_ICONS: Record<EventType, string> = {
  goal: '⚽',
  penalty_goal: '🥅',
  own_goal: '↩️',
  yellow_card: '🟨',
  red_card: '🟥',
  substitution: '🔄',
  var_decision: '🖥️',
};

export function getEventTypeLabel(eventType: EventType): string {
  return EVENT_TYPE_LABELS[eventType] ?? eventType;
}

export function getEventTypeIcon(eventType: EventType): string {
  return EVENT_TYPE_ICONS[eventType] ?? '📌';
}

export function formatMatchMinute(minute: number, extraMinute: number): string {
  return extraMinute > 0 ? `${minute}+${extraMinute}'` : `${minute}'`;
}

export function sortMatchEventsChronologically(
  events: readonly MatchEvent[]
): MatchEvent[] {
  return [...events].sort((a, b) => {
    if (a.minute !== b.minute) {
      return a.minute - b.minute;
    }
    if (a.extraMinute !== b.extraMinute) {
      return a.extraMinute - b.extraMinute;
    }
    return a.createdAt.localeCompare(b.createdAt);
  });
}

export function formatEventDetailEntries(
  detail: Record<string, unknown> | null
): Array<{ key: string; value: string }> {
  if (!detail) {
    return [];
  }
  return Object.entries(detail).map(([key, value]) => ({
    key,
    value:
      typeof value === 'object' && value !== null
        ? JSON.stringify(value)
        : String(value),
  }));
}
