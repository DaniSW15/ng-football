import { AgentCode, TokenBudget } from './agent-model';

const AGENT_CODE_LABELS: Record<AgentCode, string> = {
  scout: 'Scouting & Recruitment',
  tactical: 'Análisis Táctico',
  sports_sql: 'Consultas Sports SQL',
  data_quality: 'Calidad de Datos',
  supervisor: 'Supervisor Multi-Agente',
};

const AGENT_CODE_ICONS: Record<AgentCode, string> = {
  scout: '🔍',
  tactical: '🧠',
  sports_sql: '🗄️',
  data_quality: '🛡️',
  supervisor: '🎯',
};

export function getAgentCodeLabel(code: AgentCode | string): string {
  return AGENT_CODE_LABELS[code as AgentCode] ?? code;
}

export function getAgentCodeIcon(code: AgentCode | string): string {
  return AGENT_CODE_ICONS[code as AgentCode] ?? '🤖';
}

export function getBudgetUsagePercent(budget: TokenBudget): number {
  if (budget.maxBudgetTokens <= 0) {
    return 100;
  }
  const raw = (budget.totalUsedTokens / budget.maxBudgetTokens) * 100;
  return Math.min(100, Math.max(0, Math.round(raw * 10) / 10));
}

export function getCurrentUtcPeriod(): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}
