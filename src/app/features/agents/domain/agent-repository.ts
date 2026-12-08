import { Observable } from 'rxjs';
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
} from './agent-model';

/** Puerto de dominio para Agentes IA autónomos y presupuestos FinOps */
export abstract class AgentRepository {
  abstract getProfiles(): Observable<AgentProfile[]>;
  abstract getSessions(): Observable<AgentSession[]>;
  abstract createSession(payload: CreateAgentSessionPayload): Observable<AgentSession>;
  abstract getSessionMessages(sessionId: string): Observable<AgentMessage[]>;
  abstract executeTurn(
    sessionId: string,
    payload: ExecuteAgentTurnPayload,
  ): Observable<AgentTurnResult>;
  abstract streamTurn(
    sessionId: string,
    payload: ExecuteAgentTurnPayload,
  ): Observable<AgentStreamEvent>;
  abstract orchestrate(
    payload: OrchestrateMultiAgentPayload,
  ): Observable<MultiAgentOrchestrationResult>;
  abstract getMyBudget(): Observable<TokenBudget>;
  abstract setBudget(payload: SetTokenBudgetPayload): Observable<TokenBudget>;
  abstract unlockBudget(userId: string): Observable<TokenBudget>;
}
