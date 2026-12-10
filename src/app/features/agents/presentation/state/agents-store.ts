import { computed, inject, linkedSignal, Service, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, firstValueFrom, forkJoin, Subject, switchMap, tap } from 'rxjs';
import { AccessControlService } from '@core/services/access-control';
import { AuthSessionService } from '@core/services/auth-session';
import {
  AgentMessage,
  AgentProfile,
  AgentSession,
  AgentStreamEvent,
  CreateAgentSessionPayload,
  MultiAgentOrchestrationResult,
  OrchestrateMultiAgentPayload,
  SetTokenBudgetPayload,
  StreamingToolTrace,
  TokenBudget,
} from '@agents/domain/agent-model';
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

interface StreamRequest {
  readonly sessionId: string;
  readonly message: string;
}

export interface TurnMetricsSummary {
  readonly latencyMs: number | null;
  readonly promptTokens: number;
  readonly completionTokens: number;
}

/**
 * Signal-based store para Agentes IA autónomos, streaming SSE y presupuestos FinOps.
 */
@Service({ autoProvided: false })
export class AgentsStore {
  private readonly getProfilesUC = inject(GetAgentProfilesUsecase);
  private readonly getSessionsUC = inject(GetAgentSessionsUsecase);
  private readonly createSessionUC = inject(CreateAgentSessionUsecase);
  private readonly getSessionMessagesUC = inject(GetSessionMessagesUsecase);
  private readonly executeTurnUC = inject(ExecuteAgentTurnUsecase);
  private readonly streamTurnUC = inject(StreamAgentTurnUsecase);
  private readonly orchestrateUC = inject(OrchestrateMultiAgentUsecase);
  private readonly getMyBudgetUC = inject(GetMyBudgetUsecase);
  private readonly setBudgetUC = inject(SetTokenBudgetUsecase);
  private readonly unlockBudgetUC = inject(UnlockTokenBudgetUsecase);
  private readonly authSession = inject(AuthSessionService);
  private readonly accessControl = inject(AccessControlService);

  // --- Core Catalog & Session State ---
  readonly profiles = signal<AgentProfile[]>([]);
  readonly sessions = signal<AgentSession[]>([]);
  readonly budget = signal<TokenBudget | null>(null);
  readonly orchestrationResult = signal<MultiAgentOrchestrationResult | null>(null);

  readonly initialLoading = signal(false);
  readonly mutating = signal(false);
  readonly orchestrating = signal(false);
  readonly isStreaming = signal(false);

  private readonly actionError = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  // --- SSE Streaming Live Buffer ---
  readonly streamingUserMessage = signal<{ id: string; content: string } | null>(null);
  readonly streamingAssistantText = signal('');
  readonly streamingToolCalls = signal<StreamingToolTrace[]>([]);
  readonly lastTurnMetrics = signal<TurnMetricsSummary | null>(null);

  // --- User Auth Context ---
  readonly isAdmin = computed(() => this.accessControl.hasPermission('users:manage'));
  readonly canExecuteAgents = computed(() => this.accessControl.hasPermission('agents:execute'));
  readonly currentUserId = computed(() => this.authSession.user()?.id ?? '');

  // --- Dependent Session Selection ---
  readonly selectedSessionId = linkedSignal<AgentSession[], string | null>({
    source: this.sessions,
    computation: (sessions, previous) => {
      const prevId = previous?.value ?? null;
      if (prevId && sessions.some((session) => session.id === prevId)) {
        return prevId;
      }
      return sessions[0]?.id ?? null;
    },
  });

  // --- Messages Resource (auto-cancels stale GET on session switch) ---
  private readonly messagesResource = rxResource<AgentMessage[], string | undefined>({
    params: () => this.selectedSessionId() ?? undefined,
    stream: ({ params }) => this.getSessionMessagesUC.execute(params),
    defaultValue: [],
  });

  readonly messages = computed(() =>
    this.messagesResource.hasValue() ? this.messagesResource.value() : [],
  );

  readonly isMessagesLoading = computed(() => this.messagesResource.isLoading());

  readonly error = computed(
    () => this.actionError() ?? this.messagesResource.error()?.message ?? null,
  );

  readonly profileById = computed(
    () => new Map(this.profiles().map((profile) => [profile.id, profile])),
  );

  readonly selectedSession = computed(() => {
    const id = this.selectedSessionId();
    return this.sessions().find((session) => session.id === id) ?? null;
  });

  readonly selectedSessionProfile = computed(() => {
    const session = this.selectedSession();
    return session ? (this.profileById().get(session.agentProfileId) ?? null) : null;
  });

  private readonly streamTrigger$ = new Subject<StreamRequest | null>();

  constructor() {
    this.streamTrigger$
      .pipe(
        switchMap((req) => {
          if (!req) {
            this.isStreaming.set(false);
            return EMPTY;
          }

          this.actionError.set(null);
          this.isStreaming.set(true);
          this.resetStreamingDraft();

          return this.streamTurnUC.execute(req.sessionId, { message: req.message }).pipe(
            tap((event) => this.handleStreamEvent(req.sessionId, event)),
            catchError((err) => {
              this.isStreaming.set(false);
              this.actionError.set(
                err instanceof Error ? err.message : 'Error durante la ejecución en streaming.',
              );
              return EMPTY;
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  clearFeedback(): void {
    this.actionError.set(null);
    this.successMessage.set(null);
  }

  loadDashboard(): void {
    this.clearFeedback();
    this.initialLoading.set(true);

    forkJoin({
      profiles: this.getProfilesUC.execute(),
      sessions: this.getSessionsUC.execute(),
      budget: this.getMyBudgetUC.execute(),
    }).subscribe({
      next: ({ profiles, sessions, budget }) => {
        this.profiles.set(profiles);
        this.sessions.set(sessions);
        this.budget.set(budget);
        this.initialLoading.set(false);
      },
      error: (err) => {
        this.initialLoading.set(false);
        this.actionError.set(err instanceof Error ? err.message : String(err));
      },
    });
  }

  selectSession(sessionId: string): void {
    if (this.isStreaming()) {
      this.cancelStream();
    }
    this.clearFeedback();
    this.resetStreamingDraft();
    this.selectedSessionId.set(sessionId || null);
  }

  cancelStream(): void {
    this.streamTrigger$.next(null);
  }

  async createSession(
    payload: CreateAgentSessionPayload,
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    this.mutating.set(true);
    try {
      const created = await firstValueFrom(this.createSessionUC.execute(payload));
      this.sessions.update((current) => [created, ...current]);
      this.selectedSessionId.set(created.id);
      this.mutating.set(false);
      this.successMessage.set(`Sesión "${created.title}" creada correctamente.`);
      return;
    } catch (err) {
      this.mutating.set(false);
      const message = err instanceof Error ? err.message : 'No se pudo crear la sesión.';
      this.actionError.set(message);
      return { kind: 'serverError', message };
    }
  }

  sendTurnStream(message: string): void {
    const sessionId = this.selectedSessionId();
    if (!sessionId) {
      return;
    }
    this.clearFeedback();
    this.streamTrigger$.next({ sessionId, message });
  }

  async sendTurnSync(message: string): Promise<{ kind: string; message: string } | void> {
    const sessionId = this.selectedSessionId();
    if (!sessionId) {
      return;
    }
    this.clearFeedback();
    this.mutating.set(true);
    try {
      const result = await firstValueFrom(this.executeTurnUC.execute(sessionId, { message }));
      this.messagesResource.update((current) => [
        ...current,
        result.userMessage,
        ...result.intermediateMessages,
        result.assistantMessage,
      ]);
      this.lastTurnMetrics.set({
        latencyMs: result.latencyMs,
        promptTokens: result.promptTokens,
        completionTokens: result.completionTokens,
      });
      this.mutating.set(false);
      this.refreshBudgetQuietly();
      return;
    } catch (err) {
      this.mutating.set(false);
      const errorMsg = err instanceof Error ? err.message : 'Error ejecutando turno del agente.';
      this.actionError.set(errorMsg);
      return { kind: 'serverError', message: errorMsg };
    }
  }

  async orchestrate(
    payload: OrchestrateMultiAgentPayload,
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    this.orchestrating.set(true);
    try {
      const result = await firstValueFrom(this.orchestrateUC.execute(payload));
      this.orchestrationResult.set(result);
      this.orchestrating.set(false);
      this.refreshSessionsAndBudget();
      return;
    } catch (err) {
      this.orchestrating.set(false);
      const message =
        err instanceof Error ? err.message : 'No se pudo ejecutar la orquestación multi-agente.';
      this.actionError.set(message);
      return { kind: 'serverError', message };
    }
  }

  refreshBudget(): void {
    this.clearFeedback();
    this.getMyBudgetUC.execute().subscribe({
      next: (budget) => this.budget.set(budget),
      error: (err) => this.actionError.set(err instanceof Error ? err.message : String(err)),
    });
  }

  async setUserBudget(
    payload: SetTokenBudgetPayload,
  ): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    this.mutating.set(true);
    try {
      const updated = await firstValueFrom(this.setBudgetUC.execute(payload));
      if (updated.userId === this.currentUserId()) {
        this.budget.set(updated);
      }
      this.mutating.set(false);
      this.successMessage.set(
        `Presupuesto actualizado (${updated.maxBudgetTokens} tokens) para ${updated.period}.`,
      );
      return;
    } catch (err) {
      this.mutating.set(false);
      const message =
        err instanceof Error ? err.message : 'No se pudo actualizar el presupuesto FinOps.';
      this.actionError.set(message);
      return { kind: 'serverError', message };
    }
  }

  async unlockUserBudget(userId: string): Promise<{ kind: string; message: string } | void> {
    this.clearFeedback();
    this.mutating.set(true);
    try {
      const updated = await firstValueFrom(this.unlockBudgetUC.execute(userId));
      if (updated.userId === this.currentUserId()) {
        this.budget.set(updated);
      }
      this.mutating.set(false);
      this.successMessage.set(`Presupuesto desbloqueado correctamente para el usuario ${userId}.`);
      return;
    } catch (err) {
      this.mutating.set(false);
      const message = err instanceof Error ? err.message : 'No se pudo desbloquear el presupuesto.';
      this.actionError.set(message);
      return { kind: 'serverError', message };
    }
  }

  private handleStreamEvent(sessionId: string, event: AgentStreamEvent): void {
    switch (event.kind) {
      case 'user_message':
        this.streamingUserMessage.set({ id: event.id, content: event.content });
        break;
      case 'tool_call':
        this.streamingToolCalls.update((calls) => [
          ...calls,
          { id: event.id, name: event.name, arguments: event.arguments },
        ]);
        break;
      case 'tool_result':
        this.streamingToolCalls.update((calls) => {
          const exists = calls.some((c) => c.id === event.id);
          if (!exists) {
            return [
              ...calls,
              {
                id: event.id,
                name: event.name,
                arguments: {},
                result: event.result,
              },
            ];
          }
          return calls.map((c) => (c.id === event.id ? { ...c, result: event.result } : c));
        });
        break;
      case 'delta':
        this.streamingAssistantText.update((prev) => prev + event.content);
        break;
      case 'done':
        this.isStreaming.set(false);
        this.lastTurnMetrics.set({
          latencyMs: event.latencyMs,
          promptTokens: event.promptTokens,
          completionTokens: event.completionTokens,
        });
        this.syncAfterStreamDone(sessionId);
        break;
      case 'error':
        this.isStreaming.set(false);
        this.actionError.set(event.error);
        break;
    }
  }

  private syncAfterStreamDone(sessionId: string): void {
    forkJoin({
      messages: this.getSessionMessagesUC.execute(sessionId),
      budget: this.getMyBudgetUC.execute(),
    }).subscribe({
      next: ({ messages, budget }) => {
        if (this.selectedSessionId() === sessionId) {
          this.messagesResource.set(messages);
        }
        this.budget.set(budget);
        this.resetStreamingDraft();
      },
      error: () => {
        this.resetStreamingDraft();
      },
    });
  }

  private refreshBudgetQuietly(): void {
    this.getMyBudgetUC.execute().subscribe({
      next: (budget) => this.budget.set(budget),
      error: () => {},
    });
  }

  private refreshSessionsAndBudget(): void {
    forkJoin({
      sessions: this.getSessionsUC.execute(),
      budget: this.getMyBudgetUC.execute(),
    }).subscribe({
      next: ({ sessions, budget }) => {
        this.sessions.set(sessions);
        this.budget.set(budget);
      },
      error: () => {},
    });
  }

  private resetStreamingDraft(): void {
    this.streamingUserMessage.set(null);
    this.streamingAssistantText.set('');
    this.streamingToolCalls.set([]);
  }
}
