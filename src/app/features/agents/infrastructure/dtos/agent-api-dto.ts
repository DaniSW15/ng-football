import { AgentCode } from '@agents/domain/agent-model';

export interface ToolCallResponseDto {
  readonly id: string;
  readonly name: string;
  readonly arguments: Record<string, unknown>;
}

export interface AgentProfileResponseDto {
  readonly id: string;
  readonly code: AgentCode;
  readonly name: string;
  readonly description: string;
  readonly model_name: string;
  readonly temperature: number;
  readonly tools_enabled: readonly string[];
  readonly is_active: boolean;
  readonly created_at: string;
}

export interface CreateAgentSessionRequestDto {
  readonly agent_code: AgentCode;
  readonly title: string | null;
  readonly context_metadata: Record<string, unknown>;
}

export interface AgentSessionResponseDto {
  readonly id: string;
  readonly user_id: string;
  readonly agent_profile_id: string;
  readonly title: string;
  readonly context_metadata: Record<string, unknown>;
  readonly status: string;
  readonly created_at: string;
  readonly updated_at: string;
}

export interface AgentMessageResponseDto {
  readonly id: string;
  readonly session_id: string;
  readonly role: string;
  readonly content: string;
  readonly thought_process: string | null;
  readonly tool_calls: readonly ToolCallResponseDto[];
  readonly tool_call_id: string | null;
  readonly token_count: number;
  readonly created_at: string;
}

export interface ExecuteAgentTurnRequestDto {
  readonly message: string;
}

export interface AgentTurnResponseDto {
  readonly user_message: AgentMessageResponseDto;
  readonly assistant_message: AgentMessageResponseDto;
  readonly intermediate_messages: readonly AgentMessageResponseDto[];
  readonly latency_ms: number | null;
  readonly prompt_tokens: number;
  readonly completion_tokens: number;
}

export interface OrchestrateMultiAgentRequestDto {
  readonly query: string;
  readonly target_agents: readonly AgentCode[] | null;
}

export interface DelegatedSubTaskResponseDto {
  readonly target_agent: string;
  readonly subtask: string;
  readonly status: string;
  readonly response: string;
  readonly tool_calls_executed: readonly string[];
}

export interface MultiAgentOrchestrationResponseDto {
  readonly session_id: string;
  readonly summary: string;
  readonly delegated_results: readonly DelegatedSubTaskResponseDto[];
  readonly total_latency_ms: number;
}

export interface TokenBudgetResponseDto {
  readonly id: string;
  readonly user_id: string;
  readonly period: string;
  readonly max_budget_tokens: number;
  readonly used_prompt_tokens: number;
  readonly used_completion_tokens: number;
  readonly total_used_tokens: number;
  readonly remaining_tokens: number;
  readonly is_locked: boolean;
  readonly lock_reason: string | null;
  readonly created_at: string;
  readonly updated_at: string;
}

export interface SetTokenBudgetRequestDto {
  readonly user_id: string;
  readonly period: string | null;
  readonly max_budget_tokens: number;
}
