import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of, Subject } from 'rxjs';
import { AuthSessionService } from '@core/services/auth-session';
import { AgentStreamEvent } from '@agents/domain/agent-model';
import { GetAgentProfilesUsecase } from '@agents/application/get-agent-profiles-usecase';
import { GetAgentSessionsUsecase } from '@agents/application/get-agent-sessions-usecase';
import { CreateAgentSessionUsecase } from '@agents/application/create-agent-session-usecase';
import { GetSessionMessagesUsecase } from '@agents/application/get-session-messages-usecase';
import { ExecuteAgentTurnUsecase } from '@agents/application/execute-agent-turn-usecase';
import { StreamAgentTurnUsecase } from '@agents/application/stream-agent-turn-usecase';
import { OrchestrateMultiAgentUsecase } from '@agents/application/orchestrate-multi-agent-usecase';
import { GetMyBudgetUsecase } from '@agents/application/get-my-budget-usecase';
import { SetTokenBudgetUsecase } from '@agents/application/set-token-budget-usecase';
import { UnlockTokenBudgetUsecase } from '@agents/application/unlock-token-budget-usecase';
import { AgentsStore } from './agents-store';

describe('AgentsStore', () => {
  const sampleProfile = {
    id: 'prof-1',
    code: 'scout' as const,
    name: 'Scouting & Recruitment Agent',
    description: 'Talento',
    modelName: 'gemini-3.5-flash',
    temperature: 0.2,
    toolsEnabled: ['get_player_info'],
    isActive: true,
    createdAt: '2026-11-25T01:00:00Z',
  };

  const sampleSession = {
    id: 'sess-1',
    userId: 'user-1',
    agentProfileId: 'prof-1',
    title: 'Scouting Vinicius',
    contextMetadata: {},
    status: 'active',
    createdAt: '2026-11-25T01:00:00Z',
    updatedAt: '2026-11-25T01:00:00Z',
  };

  const sampleBudget = {
    id: 'b-1',
    userId: 'user-1',
    period: '2026-12',
    maxBudgetTokens: 250000,
    usedPromptTokens: 1000,
    usedCompletionTokens: 500,
    totalUsedTokens: 1500,
    remainingTokens: 248500,
    isLocked: false,
    lockReason: null,
    createdAt: '2026-11-25T01:00:00Z',
    updatedAt: '2026-11-25T01:00:00Z',
  };

  let store: AgentsStore;
  let stream$: Subject<AgentStreamEvent>;
  let getMessagesSpy: ReturnType<typeof vi.fn>;
  let getBudgetSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    stream$ = new Subject<AgentStreamEvent>();
    getMessagesSpy = vi.fn().mockReturnValue(of([]));
    getBudgetSpy = vi.fn().mockReturnValue(of(sampleBudget));

    TestBed.configureTestingModule({
      providers: [
        AgentsStore,
        {
          provide: AuthSessionService,
          useValue: {
            isAdmin: signal(true),
            userRole: signal('admin'),
            user: signal({
              id: 'user-1',
              email: 'admin@test.com',
              fullName: 'Admin',
              role: 'admin',
              isActive: true,
              createdAt: '2026-11-25T01:00:00Z',
            }),
          },
        },
        {
          provide: GetAgentProfilesUsecase,
          useValue: { execute: () => of([sampleProfile]) },
        },
        {
          provide: GetAgentSessionsUsecase,
          useValue: { execute: () => of([sampleSession]) },
        },
        {
          provide: CreateAgentSessionUsecase,
          useValue: { execute: () => of(sampleSession) },
        },
        {
          provide: GetSessionMessagesUsecase,
          useValue: { execute: getMessagesSpy },
        },
        {
          provide: ExecuteAgentTurnUsecase,
          useValue: { execute: vi.fn() },
        },
        {
          provide: StreamAgentTurnUsecase,
          useValue: { execute: () => stream$.asObservable() },
        },
        {
          provide: OrchestrateMultiAgentUsecase,
          useValue: {
            execute: () =>
              of({
                sessionId: 'sess-orch',
                summary: 'Resumen consolidado',
                delegatedResults: [],
                totalLatencyMs: 900,
              }),
          },
        },
        {
          provide: GetMyBudgetUsecase,
          useValue: { execute: getBudgetSpy },
        },
        {
          provide: SetTokenBudgetUsecase,
          useValue: {
            execute: () => of({ ...sampleBudget, maxBudgetTokens: 500000 }),
          },
        },
        {
          provide: UnlockTokenBudgetUsecase,
          useValue: { execute: () => of(sampleBudget) },
        },
      ],
    });

    store = TestBed.inject(AgentsStore);
  });

  it('should load profiles, sessions, budget, and stream SSE turn cleanly', () => {
    store.loadDashboard();
    TestBed.tick();

    expect(store.profiles().length).toBe(1);
    expect(store.selectedSessionId()).toBe('sess-1');
    expect(store.budget()?.maxBudgetTokens).toBe(250000);

    store.sendTurnStream('Analiza a Vinicius');
    expect(store.isStreaming()).toBe(true);

    stream$.next({
      kind: 'user_message',
      id: 'm1',
      content: 'Analiza a Vinicius',
    });
    stream$.next({
      kind: 'tool_call',
      id: 'tc1',
      name: 'search_scouting_reports',
      arguments: { player: 'Vinicius' },
    });
    stream$.next({
      kind: 'tool_result',
      id: 'tc1',
      name: 'search_scouting_reports',
      result: '{"ok":true}',
    });
    stream$.next({ kind: 'delta', content: 'Informe ' });
    stream$.next({ kind: 'delta', content: 'táctico.' });

    expect(store.streamingToolCalls()[0].result).toBe('{"ok":true}');
    expect(store.streamingAssistantText()).toBe('Informe táctico.');

    const persistedMsg = {
      id: 'm2',
      sessionId: 'sess-1',
      role: 'assistant',
      content: 'Informe táctico.',
      thoughtProcess: null,
      toolCalls: [],
      toolCallId: null,
      tokenCount: 65,
      createdAt: '2026-11-25T01:00:05Z',
    };
    getMessagesSpy.mockReturnValue(of([persistedMsg]));
    getBudgetSpy.mockReturnValue(of({ ...sampleBudget, totalUsedTokens: 1685 }));

    stream$.next({
      kind: 'done',
      assistantMessageId: 'm2',
      latencyMs: 1150,
      promptTokens: 120,
      completionTokens: 65,
    });

    expect(store.isStreaming()).toBe(false);
    expect(store.messages()).toEqual([persistedMsg]);
    expect(store.budget()?.totalUsedTokens).toBe(1685);
    expect(store.lastTurnMetrics()?.latencyMs).toBe(1150);
  });

  it('should execute multi-agent orchestration and set admin budget', async () => {
    store.loadDashboard();
    TestBed.tick();

    await store.orchestrate({ query: 'Consulta global', targetAgents: ['scout'] });
    expect(store.orchestrationResult()?.summary).toBe('Resumen consolidado');

    await store.setUserBudget({
      userId: 'user-1',
      period: '2026-12',
      maxBudgetTokens: 500000,
    });
    expect(store.budget()?.maxBudgetTokens).toBe(500000);
  });
});
