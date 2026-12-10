import { required, schema, validate } from '@angular/forms/signals';
import {
  applyIntegerRangeRule,
  applyPlainJsonObjectRule,
  applyUuidRule,
  parsePlainJsonObject,
} from '@shared';
import {
  AGENT_CODES,
  AgentTurnFormModel,
  CreateAgentSessionFormModel,
  OrchestrateFormModel,
  SetTokenBudgetFormModel,
  UnlockBudgetFormModel,
} from '@agents/domain/agent-model';

const PERIOD_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export function parseContextMetadataJson(raw: string): Record<string, unknown> {
  return (
    parsePlainJsonObject(
      raw,
      'El contexto JSON debe ser un objeto (ej. {"competition": "LaLiga"})',
    ) ?? {}
  );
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

  applyPlainJsonObjectRule(
    session.contextMetadataJson,
    'El contexto JSON debe ser un objeto (ej. {"competition": "LaLiga"})',
  );
});

export const agentTurnSchema = schema<AgentTurnFormModel>((turn) => {
  required(turn.message, { message: 'Escribe un mensaje para el agente' });
  validate(turn.message, ({ value }) => {
    if (value().trim().length > 10000) {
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
  applyUuidRule(budget.userId);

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
  applyIntegerRangeRule(budget.maxBudgetTokens, {
    min: 1,
    kind: 'positiveInt',
    integerMessage: 'Debe ser un entero mayor que 0',
    rangeMessage: 'Debe ser un entero mayor que 0',
  });
});

export const unlockBudgetSchema = schema<UnlockBudgetFormModel>((unlock) => {
  required(unlock.userId, { message: 'El UUID del usuario es obligatorio' });
  applyUuidRule(unlock.userId);
});
