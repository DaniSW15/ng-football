import { HttpClient } from '@angular/common/http';
import { inject, InjectionToken, Service } from '@angular/core';
import { firstValueFrom, map, Observable } from 'rxjs';
import { API_CONFIG } from '@core/config/api.config';
import { AuthSessionService } from '@core/services/auth-session';
import { AuthRepository } from '@auth/domain/auth-repository';
import {
  AgentMessage,
  AgentProfile,
  AgentSession,
  AgentStreamEvent,
  AgentTurnResult,
  CreateAgentSessionPayload,
  ExecuteAgentTurnPayload,
  MultiAgentOrchestrationResult,
  OrchestrateMultiAgentPayload,
  SetTokenBudgetPayload,
  TokenBudget,
} from '@agents/domain/agent-model';
import { AgentRepository } from '@agents/domain/agent-repository';
import {
  AgentMessageResponseDto,
  AgentProfileResponseDto,
  AgentSessionResponseDto,
  AgentTurnResponseDto,
  MultiAgentOrchestrationResponseDto,
  TokenBudgetResponseDto,
} from './dtos/agent-api-dto';
import { AgentApiMapper } from './agent-api-mapper';

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export const AGENT_SSE_FETCH = new InjectionToken<FetchLike | null>('AGENT_SSE_FETCH', {
  factory: () => (typeof fetch !== 'undefined' ? fetch.bind(globalThis) : null),
});

async function extractHttpErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as {
      detail?: unknown;
      title?: unknown;
      message?: unknown;
    };
    if (typeof body?.detail === 'string' && body.detail.trim()) {
      return body.detail;
    }
    if (Array.isArray(body?.detail)) {
      const msgs = body.detail
        .map((item) =>
          typeof (item as { msg?: unknown })?.msg === 'string'
            ? (item as { msg: string }).msg
            : null,
        )
        .filter((msg): msg is string => msg !== null);
      if (msgs.length > 0) {
        return msgs.join(' · ');
      }
    }
    if (typeof body?.title === 'string' && body.title.trim()) {
      return body.title;
    }
    if (typeof body?.message === 'string' && body.message.trim()) {
      return body.message;
    }
  } catch {
    // Non-JSON error body falls back to status text
  }

  if (response.status === 429) {
    return 'Límite de solicitudes o cuota de tokens FinOps excedida.';
  }
  if (response.status === 404) {
    return 'Sesión o perfil de agente no encontrado.';
  }
  if (response.status === 403) {
    return 'No tienes permiso para ejecutar agentes IA.';
  }
  if (response.status === 401) {
    return 'Sesión expirada o no autorizada.';
  }
  return `Error en streaming SSE (${response.status}).`;
}

/**
 * Adaptador HTTP + SSE para los endpoints de /api/v1/agents.
 */
@Service({ autoProvided: false })
export class AgentHttpAdapter extends AgentRepository {
  private readonly http = inject(HttpClient);
  private readonly apiConfig = inject(API_CONFIG);
  private readonly session = inject(AuthSessionService);
  private readonly authRepository = inject(AuthRepository, { optional: true });
  private readonly fetchImpl = inject(AGENT_SSE_FETCH);

  override getProfiles(): Observable<AgentProfile[]> {
    return this.http
      .get<AgentProfileResponseDto[]>('/agents/profiles')
      .pipe(map((dtos) => dtos.map(AgentApiMapper.toProfileDomain)));
  }

  override getSessions(): Observable<AgentSession[]> {
    return this.http
      .get<AgentSessionResponseDto[]>('/agents/sessions')
      .pipe(map((dtos) => dtos.map(AgentApiMapper.toSessionDomain)));
  }

  override createSession(payload: CreateAgentSessionPayload): Observable<AgentSession> {
    const dto = AgentApiMapper.toCreateSessionDto(payload);
    return this.http
      .post<AgentSessionResponseDto>('/agents/sessions', dto)
      .pipe(map(AgentApiMapper.toSessionDomain));
  }

  override getSessionMessages(sessionId: string): Observable<AgentMessage[]> {
    return this.http
      .get<AgentMessageResponseDto[]>(`/agents/sessions/${sessionId}/messages`)
      .pipe(map((dtos) => dtos.map(AgentApiMapper.toMessageDomain)));
  }

  override executeTurn(
    sessionId: string,
    payload: ExecuteAgentTurnPayload,
  ): Observable<AgentTurnResult> {
    const dto = AgentApiMapper.toExecuteTurnDto(payload);
    return this.http
      .post<AgentTurnResponseDto>(`/agents/sessions/${sessionId}/turns`, dto)
      .pipe(map(AgentApiMapper.toTurnResultDomain));
  }

  override streamTurn(
    sessionId: string,
    payload: ExecuteAgentTurnPayload,
  ): Observable<AgentStreamEvent> {
    return new Observable<AgentStreamEvent>((subscriber) => {
      if (!this.fetchImpl) {
        subscriber.error(new Error('El navegador no soporta streaming SSE vía Fetch API.'));
        return;
      }

      const abortController = new AbortController();
      const base = this.apiConfig.baseUrl.replace(/\/+$/, '');
      const url = `${base}/agents/sessions/${sessionId}/turns/stream`;
      const body = JSON.stringify(AgentApiMapper.toExecuteTurnDto(payload));

      const openStream = async (accessToken: string | null) =>
        this.fetchImpl!(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/event-stream',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body,
          signal: abortController.signal,
        });

      const run = async () => {
        let response = await openStream(this.session.accessToken());

        if (response.status === 401 && this.authRepository && this.session.refreshToken()) {
          try {
            const refreshed = await firstValueFrom(
              this.authRepository.refresh(this.session.refreshToken()!),
            );
            this.session.setSession(refreshed);
            response = await openStream(refreshed.tokens.accessToken);
          } catch {
            this.session.clearSession();
          }
        }

        if (!response.ok) {
          const message = await extractHttpErrorMessage(response);
          throw new Error(message);
        }

        if (!response.body) {
          throw new Error('La respuesta SSE no contiene flujo de datos.');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split(/\r?\n\r?\n/);
          buffer = frames.pop() ?? '';

          for (const frame of frames) {
            const event = AgentApiMapper.parseSseFrame(frame);
            if (event) {
              subscriber.next(event);
            }
          }
        }

        const remaining = buffer + decoder.decode();
        if (remaining.trim()) {
          const event = AgentApiMapper.parseSseFrame(remaining);
          if (event) {
            subscriber.next(event);
          }
        }

        subscriber.complete();
      };

      run().catch((err: unknown) => {
        if (abortController.signal.aborted) {
          return;
        }
        subscriber.error(
          err instanceof Error ? err : new Error('Error durante el streaming del agente.'),
        );
      });

      return () => {
        abortController.abort();
      };
    });
  }

  override orchestrate(
    payload: OrchestrateMultiAgentPayload,
  ): Observable<MultiAgentOrchestrationResult> {
    const dto = AgentApiMapper.toOrchestrateDto(payload);
    return this.http
      .post<MultiAgentOrchestrationResponseDto>('/agents/orchestrate', dto)
      .pipe(map(AgentApiMapper.toOrchestrationResultDomain));
  }

  override getMyBudget(): Observable<TokenBudget> {
    return this.http
      .get<TokenBudgetResponseDto>('/agents/budgets/me')
      .pipe(map(AgentApiMapper.toBudgetDomain));
  }

  override setBudget(payload: SetTokenBudgetPayload): Observable<TokenBudget> {
    const dto = AgentApiMapper.toSetBudgetDto(payload);
    return this.http
      .post<TokenBudgetResponseDto>('/agents/budgets', dto)
      .pipe(map(AgentApiMapper.toBudgetDomain));
  }

  override unlockBudget(userId: string): Observable<TokenBudget> {
    return this.http
      .post<TokenBudgetResponseDto>(`/agents/budgets/${userId}/unlock`, null)
      .pipe(map(AgentApiMapper.toBudgetDomain));
  }
}
