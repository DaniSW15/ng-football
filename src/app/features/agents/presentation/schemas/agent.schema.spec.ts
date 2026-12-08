import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { CreateAgentSessionFormModel, SetTokenBudgetFormModel } from '@agents/domain/agent-model';
import {
  createAgentSessionSchema,
  parseContextMetadataJson,
  setTokenBudgetSchema,
} from './agent.schema';

describe('agent.schema', () => {
  it('should validate createAgentSessionSchema title length and JSON metadata', () => {
    const model = signal<CreateAgentSessionFormModel>({
      agentCode: 'scout',
      title: 'Scouting de extremos',
      contextMetadataJson: '{"competition": "LaLiga"}',
    });
    const sessionForm = TestBed.runInInjectionContext(() => form(model, createAgentSessionSchema));

    expect(sessionForm().valid()).toBe(true);
    expect(parseContextMetadataJson('{"competition": "LaLiga"}')).toEqual({
      competition: 'LaLiga',
    });

    model.update((m) => ({ ...m, title: 'x'.repeat(201) }));
    expect(sessionForm.title().valid()).toBe(false);

    model.update((m) => ({
      ...m,
      title: 'Ok',
      contextMetadataJson: '["not-an-object"]',
    }));
    expect(sessionForm.contextMetadataJson().valid()).toBe(false);
  });

  it('should validate setTokenBudgetSchema UUID, YYYY-MM period, and positive tokens', () => {
    const model = signal<SetTokenBudgetFormModel>({
      userId: 'f31d4285-d135-42bd-a285-5b0c670e614d',
      period: '2026-12',
      maxBudgetTokens: '250000',
    });
    const budgetForm = TestBed.runInInjectionContext(() => form(model, setTokenBudgetSchema));

    expect(budgetForm().valid()).toBe(true);

    model.update((m) => ({ ...m, period: '2026-13', maxBudgetTokens: '0' }));
    expect(budgetForm.period().valid()).toBe(false);
    expect(budgetForm.maxBudgetTokens().valid()).toBe(false);
  });
});
