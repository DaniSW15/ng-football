import { required, schema, validate } from '@angular/forms/signals';
import {
  AGENT_CODES,
  AgentTurnFormModel,
  CreateAgentSessionFormModel,
  OrchestrateFormModel,
  SetTokenBudgetFormModel,
  UnlockBudgetFormModel,
} from '@agents/domain/agent-model';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PERIOD_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const INTEGER_PATTERN = /^\d+$/;

export function parseContextMetadataJson(raw: string): Record<string, unknown> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {};
  }
  const parsed: unknown = JSON.parse(trimmed);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('El contexto JSON debe ser un objeto (ej. {"competition": "LaLiga"})');
  }
  return parsed as Record<string, unknown>;
}

export const createAgentSessionSchema = schema<CreateAgentSessionFormModel>((session) => {
  required(session.agentCode, { message: 'Selecciona un perfil de agente' });
  validate(session.agentCode, ({ value }) => {
    if (!AGENT_CODES.includes(value())) {
      return { kind: 'invalidAgent', message: 'Código de agente inválido' };
    }
    return undefined;
  });

  validate(session.title, ({ value }) => {
    if (value().trim().length > 200) {
      return {
        kind: 'maxLength',
        message: 'El título no puede superar 200 caracteres',
      };
    }
    return undefined;
  });

  validate(session.contextMetadataJson, ({ value }) => {
    const raw = value().trim();
    if (!raw) {
      return undefined;
    }
    try {
      parseContextMetadataJson(raw);
      return undefined;
    } catch (err) {
      return {
        kind: 'invalidJson',
        message: err instanceof Error ? err.message : 'JSON inválido para metadatos de contexto',
      };
    }
  });
});

export const agentTurnSchema = schema<AgentTurnFormModel>((turn) => {
  required(turn.message, { message: 'Escribe un mensaje para el agente' });
  validate(turn.message, ({ value }) => {
    const len = value().trim().length;
    if (len > 10000) {
      return {
        kind: 'maxLength',
        message: 'El mensaje no puede superar 10,000 caracteres',
      };
    }
    return undefined;
  });
});

export const orchestrateSchema = schema<OrchestrateFormModel>((req) => {
  required(req.query, {
    message: 'Escribe la consulta táctica o analítica',
  });
  validate(req.query, ({ value }) => {
    if (value().trim().length > 10000) {
      return {
        kind: 'maxLength',
        message: 'La consulta no puede superar 10,000 caracteres',
      };
    }
    return undefined;
  });
});

export const setTokenBudgetSchema = schema<SetTokenBudgetFormModel>((budget) => {
  required(budget.userId, { message: 'El UUID del usuario es obligatorio' });
  validate(budget.userId, ({ value }) => {
    const raw = value().trim();
    if (raw && !UUID_PATTERN.test(raw)) {
      return { kind: 'invalidUuid', message: 'Introduce un UUID válido' };
    }
    return undefined;
  });

  validate(budget.period, ({ value }) => {
    const raw = value().trim();
    if (raw && !PERIOD_PATTERN.test(raw)) {
      return {
        kind: 'invalidPeriod',
        message: 'Usa formato YYYY-MM (ej. 2026-12)',
      };
    }
    return undefined;
  });

  required(budget.maxBudgetTokens, {
    message: 'El presupuesto máximo es obligatorio',
  });
  validate(budget.maxBudgetTokens, ({ value }) => {
    const raw = value().trim();
    if (!raw) {
      return undefined;
    }
    if (!INTEGER_PATTERN.test(raw) || Number(raw) <= 0) {
      return {
        kind: 'positiveInt',
        message: 'Debe ser un entero mayor que 0',
      };
    }
    return undefined;
  });
});

export const unlockBudgetSchema = schema<UnlockBudgetFormModel>((unlock) => {
  required(unlock.userId, { message: 'El UUID del usuario es obligatorio' });
  validate(unlock.userId, ({ value }) => {
    const raw = value().trim();
    if (raw && !UUID_PATTERN.test(raw)) {
      return { kind: 'invalidUuid', message: 'Introduce un UUID válido' };
    }
    return undefined;
  });
});
