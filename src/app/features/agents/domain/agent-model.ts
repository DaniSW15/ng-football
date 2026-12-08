export const AGENT_CODES = [
  'scout',
  'tactical',
  'sports_sql',
  'data_quality',
  'supervisor',
] as const;

export type AgentCode = (typeof AGENT_CODES)[number];

export interface AgentToolCall {
  readonly id: string;
  readonly name: string;
  readonly arguments: Record<string, unknown>;
}

export interface AgentProfile {
  readonly id: string;
  readonly code: AgentCode;
  readonly name: string;
  readonly description: string;
  readonly modelName: string;
  readonly temperature: number;
  readonly toolsEnabled: readonly string[];
  readonly isActive: boolean;
  readonly createdAt: string;
}

export interface AgentSession {
  readonly id: string;
  readonly userId: string;
  readonly agentProfileId: string;
  readonly title: string;
  readonly contextMetadata: Record<string, unknown>;
  readonly status: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface AgentMessage {
  readonly id: string;
  readonly sessionId: string;
  readonly role: string;
  readonly content: string;
  readonly thoughtProcess: string | null;
  readonly toolCalls: readonly AgentToolCall[];
  readonly toolCallId: string | null;
  readonly tokenCount: number;
  readonly createdAt: string;
}

export interface AgentTurnResult {
  readonly userMessage: AgentMessage;
  readonly assistantMessage: AgentMessage;
  readonly intermediateMessages: readonly AgentMessage[];
  readonly latencyMs: number | null;
  readonly promptTokens: number;
  readonly completionTokens: number;
}

export interface CreateAgentSessionPayload {
  readonly agentCode: AgentCode;
  readonly title?: string | null;
  readonly contextMetadata?: Record<string, unknown>;
}

export interface ExecuteAgentTurnPayload {
  readonly message: string;
}

export interface OrchestrateMultiAgentPayload {
  readonly query: string;
  readonly targetAgents?: readonly AgentCode[] | null;
}

export interface DelegatedSubTask {
  readonly targetAgent: string;
  readonly subtask: string;
  readonly status: string;
  readonly response: string;
  readonly toolCallsExecuted: readonly string[];
}

export interface MultiAgentOrchestrationResult {
  readonly sessionId: string;
  readonly summary: string;
  readonly delegatedResults: readonly DelegatedSubTask[];
  readonly totalLatencyMs: number;
}

export interface TokenBudget {
  readonly id: string;
  readonly userId: string;
  readonly period: string;
  readonly maxBudgetTokens: number;
  readonly usedPromptTokens: number;
  readonly usedCompletionTokens: number;
  readonly totalUsedTokens: number;
  readonly remainingTokens: number;
  readonly isLocked: boolean;
  readonly lockReason: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface SetTokenBudgetPayload {
  readonly userId: string;
  readonly period?: string | null;
  readonly maxBudgetTokens: number;
}

/** Eventos SSE emitidos por POST /api/v1/agents/sessions/{id}/turns/stream */
export type AgentStreamEvent =
  | { readonly kind: 'user_message'; readonly id: string; readonly content: string }
  | {
      readonly kind: 'tool_call';
      readonly id: string;
      readonly name: string;
      readonly arguments: Record<string, unknown>;
    }
  | {
      readonly kind: 'tool_result';
      readonly id: string;
      readonly name: string;
      readonly result: string;
    }
  | { readonly kind: 'delta'; readonly content: string }
  | {
      readonly kind: 'done';
      readonly assistantMessageId: string;
      readonly latencyMs: number;
      readonly promptTokens: number;
      readonly completionTokens: number;
    }
  | { readonly kind: 'error'; readonly error: string };

export interface StreamingToolTrace {
  readonly id: string;
  readonly name: string;
  readonly arguments: Record<string, unknown>;
  readonly result?: string;
}

export interface CreateAgentSessionFormModel {
  readonly agentCode: AgentCode;
  readonly title: string;
  readonly contextMetadataJson: string;
}

export interface AgentTurnFormModel {
  readonly message: string;
}

export interface OrchestrateFormModel {
  readonly query: string;
}

export interface SetTokenBudgetFormModel {
  readonly userId: string;
  readonly period: string;
  readonly maxBudgetTokens: string;
}

export interface UnlockBudgetFormModel {
  readonly userId: string;
}
