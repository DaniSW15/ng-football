import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { API_CONFIG } from '@core/config/api.config';
import { AuthSessionService } from '@core/services/auth-session';
import { AgentStreamEvent } from '@agents/domain/agent-model';
import { AGENT_SSE_FETCH, AgentHttpAdapter } from './agent-http-adapter';

describe('AgentHttpAdapter', () => {
  let adapter: AgentHttpAdapter;
  let httpTesting: HttpTestingController;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        AgentHttpAdapter,
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: API_CONFIG,
          useValue: { baseUrl: 'http://localhost:8000/api/v1' },
        },
        {
          provide: AuthSessionService,
          useValue: {
            accessToken: signal('jwt-token-123'),
            refreshToken: signal(null),
            setSession: vi.fn(),
            clearSession: vi.fn(),
          },
        },
        {
          provide: AGENT_SSE_FETCH,
          useValue: fetchMock,
        },
      ],
    });

    adapter = TestBed.inject(AgentHttpAdapter);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should fetch profiles and create session cleanly', () => {
    adapter.getProfiles().subscribe((profiles) => {
      expect(profiles[0]).toMatchObject({
        code: 'scout',
        modelName: 'gemini-3.5-flash',
      });
    });

    const req1 = httpTesting.expectOne('/agents/profiles');
    expect(req1.request.method).toBe('GET');
    req1.flush([
      {
        id: 'prof-1',
        code: 'scout',
        name: 'Scouting & Recruitment Agent',
        description: 'Especialista',
        model_name: 'gemini-3.5-flash',
        temperature: 0.2,
        tools_enabled: ['get_player_info'],
        is_active: true,
        created_at: '2026-11-25T01:00:00Z',
      },
    ]);

    adapter
      .createSession({
        agentCode: 'scout',
        title: 'Analisis',
        contextMetadata: { competition: 'LaLiga' },
      })
      .subscribe((session) => {
        expect(session.status).toBe('active');
      });

    const req2 = httpTesting.expectOne('/agents/sessions');
    expect(req2.request.method).toBe('POST');
    expect(req2.request.body).toEqual({
      agent_code: 'scout',
      title: 'Analisis',
      context_metadata: { competition: 'LaLiga' },
    });
    req2.flush({
      id: 'sess-1',
      user_id: 'user-1',
      agent_profile_id: 'prof-1',
      title: 'Analisis',
      context_metadata: { competition: 'LaLiga' },
      status: 'active',
      created_at: '2026-11-25T01:00:00Z',
      updated_at: '2026-11-25T01:00:00Z',
    });
  });

  it('should orchestrate multi-agent query and manage FinOps budgets', () => {
    adapter
      .orchestrate({
        query: 'Evalúa a Vinicius y la tabla',
        targetAgents: ['scout', 'sports_sql'],
      })
      .subscribe((res) => {
        expect(res.totalLatencyMs).toBe(2450);
        expect(res.delegatedResults[0].targetAgent).toBe('scout');
      });

    const req1 = httpTesting.expectOne('/agents/orchestrate');
    expect(req1.request.method).toBe('POST');
    expect(req1.request.body).toEqual({
      query: 'Evalúa a Vinicius y la tabla',
      target_agents: ['scout', 'sports_sql'],
    });
    req1.flush({
      session_id: 'sess-9',
      summary: 'Síntesis ejecutiva',
      delegated_results: [
        {
          target_agent: 'scout',
          subtask: 'Evaluar',
          status: 'completed',
          response: 'Excelente',
          tool_calls_executed: ['search_scouting_reports'],
        },
      ],
      total_latency_ms: 2450,
    });

    adapter
      .setBudget({
        userId: 'user-1',
        period: '2026-11',
        maxBudgetTokens: 500000,
      })
      .subscribe((budget) => expect(budget.maxBudgetTokens).toBe(500000));

    const req2 = httpTesting.expectOne('/agents/budgets');
    expect(req2.request.method).toBe('POST');
    expect(req2.request.body).toEqual({
      user_id: 'user-1',
      period: '2026-11',
      max_budget_tokens: 500000,
    });
    req2.flush({
      id: 'b-1',
      user_id: 'user-1',
      period: '2026-11',
      max_budget_tokens: 500000,
      used_prompt_tokens: 0,
      used_completion_tokens: 0,
      total_used_tokens: 0,
      remaining_tokens: 500000,
      is_locked: false,
      lock_reason: null,
      created_at: '2026-11-25T01:00:00Z',
      updated_at: '2026-11-25T01:00:00Z',
    });

    adapter.unlockBudget('user-1').subscribe((b) => expect(b.isLocked).toBe(false));
    const req3 = httpTesting.expectOne('/agents/budgets/user-1/unlock');
    expect(req3.request.method).toBe('POST');
    req3.flush({
      id: 'b-1',
      user_id: 'user-1',
      period: '2026-11',
      max_budget_tokens: 500000,
      used_prompt_tokens: 0,
      used_completion_tokens: 0,
      total_used_tokens: 0,
      remaining_tokens: 500000,
      is_locked: false,
      lock_reason: null,
      created_at: '2026-11-25T01:00:00Z',
      updated_at: '2026-11-25T01:00:00Z',
    });
  });

  it('should stream SSE events across split chunks via streamTurn()', async () => {
    const encoder = new TextEncoder();
    const chunks = [
      encoder.encode('event: user_message\ndata: {"id":"u1","content":"Hola"}\n\n'),
      encoder.encode(
        'event: tool_call\ndata: {"id":"tc1","name":"get_team_standings","arguments":{"season_id":"s1"}}\n\nevent: delta\ndata: {"content":"Parcial ',
      ),
      encoder.encode(
        'final"}\n\nevent: done\ndata: {"assistant_message_id":"a1","latency_ms":1150,"prompt_tokens":120,"completion_tokens":65}\n\n',
      ),
    ];

    let index = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (index < chunks.length) {
          controller.enqueue(chunks[index++]);
        } else {
          controller.close();
        }
      },
    });

    fetchMock.mockResolvedValue(new Response(stream, { status: 200 }));

    const events: AgentStreamEvent[] = [];
    await new Promise<void>((resolve, reject) => {
      adapter.streamTurn('sess-1', { message: 'Hola' }).subscribe({
        next: (ev) => events.push(ev),
        error: reject,
        complete: resolve,
      });
    });

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8000/api/v1/agents/sessions/sess-1/turns/stream',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-token-123',
        }),
      }),
    );
    expect(events.map((e) => e.kind)).toEqual(['user_message', 'tool_call', 'delta', 'done']);
  });

  it('should surface HTTP error details on failed pre-validation in streamTurn()', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Token budget exceeded for period 2026-12.' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const errMessage = await new Promise<string>((resolve) => {
      adapter.streamTurn('sess-1', { message: 'Hola' }).subscribe({
        error: (err) => resolve(err instanceof Error ? err.message : String(err)),
      });
    });

    expect(errMessage).toBe('Token budget exceeded for period 2026-12.');
  });
});
