import {
  AgentMessage,
  AgentProfile,
  AgentSession,
  AgentStreamEvent,
  AgentTurnResult,
  CreateAgentSessionPayload,
  DelegatedSubTask,
  ExecuteAgentTurnPayload,
  MultiAgentOrchestrationResult,
  OrchestrateMultiAgentPayload,
  SetTokenBudgetPayload,
  TokenBudget,
} from '@agents/domain/agent-model';
import {
  AgentMessageResponseDto,
  AgentProfileResponseDto,
  AgentSessionResponseDto,
  AgentTurnResponseDto,
  CreateAgentSessionRequestDto,
  DelegatedSubTaskResponseDto,
  ExecuteAgentTurnRequestDto,
  MultiAgentOrchestrationResponseDto,
  OrchestrateMultiAgentRequestDto,
  SetTokenBudgetRequestDto,
  TokenBudgetResponseDto,
} from './dtos/agent-api-dto';

/** Mapeador bidireccional entre DTOs de /agents y dominio */
export class AgentApiMapper {
  static toProfileDomain(dto: AgentProfileResponseDto): AgentProfile {
    return {
      id: dto.id,
      code: dto.code,
      name: dto.name,
      description: dto.description,
      modelName: dto.model_name,
      temperature: dto.temperature,
      toolsEnabled: [...dto.tools_enabled],
      isActive: dto.is_active,
      createdAt: dto.created_at,
    };
  }

  static toSessionDomain(dto: AgentSessionResponseDto): AgentSession {
    return {
      id: dto.id,
      userId: dto.user_id,
      agentProfileId: dto.agent_profile_id,
      title: dto.title,
      contextMetadata: { ...(dto.context_metadata ?? {}) },
      status: dto.status,
      createdAt: dto.created_at,
      updatedAt: dto.updated_at,
    };
  }

  static toCreateSessionDto(payload: CreateAgentSessionPayload): CreateAgentSessionRequestDto {
    return {
      agent_code: payload.agentCode,
      title: payload.title?.trim() || null,
      context_metadata: payload.contextMetadata ?? {},
    };
  }

  static toMessageDomain(dto: AgentMessageResponseDto): AgentMessage {
    return {
      id: dto.id,
      sessionId: dto.session_id,
      role: dto.role,
      content: dto.content,
      thoughtProcess: dto.thought_process,
      toolCalls: (dto.tool_calls ?? []).map((tc) => ({
        id: tc.id,
        name: tc.name,
        arguments: { ...(tc.arguments ?? {}) },
      })),
      toolCallId: dto.tool_call_id,
      tokenCount: dto.token_count,
      createdAt: dto.created_at,
    };
  }

  static toExecuteTurnDto(payload: ExecuteAgentTurnPayload): ExecuteAgentTurnRequestDto {
    return { message: payload.message };
  }

  static toTurnResultDomain(dto: AgentTurnResponseDto): AgentTurnResult {
    return {
      userMessage: AgentApiMapper.toMessageDomain(dto.user_message),
      assistantMessage: AgentApiMapper.toMessageDomain(dto.assistant_message),
      intermediateMessages: (dto.intermediate_messages ?? []).map(AgentApiMapper.toMessageDomain),
      latencyMs: dto.latency_ms,
      promptTokens: dto.prompt_tokens,
      completionTokens: dto.completion_tokens,
    };
  }

  static toOrchestrateDto(payload: OrchestrateMultiAgentPayload): OrchestrateMultiAgentRequestDto {
    const targets = payload.targetAgents;
    return {
      query: payload.query,
      target_agents: targets && targets.length > 0 ? [...targets] : null,
    };
  }

  static toDelegatedSubTaskDomain(dto: DelegatedSubTaskResponseDto): DelegatedSubTask {
    return {
      targetAgent: dto.target_agent,
      subtask: dto.subtask,
      status: dto.status,
      response: dto.response,
      toolCallsExecuted: [...(dto.tool_calls_executed ?? [])],
    };
  }

  static toOrchestrationResultDomain(
    dto: MultiAgentOrchestrationResponseDto,
  ): MultiAgentOrchestrationResult {
    return {
      sessionId: dto.session_id,
      summary: dto.summary,
      delegatedResults: (dto.delegated_results ?? []).map(AgentApiMapper.toDelegatedSubTaskDomain),
      totalLatencyMs: dto.total_latency_ms,
    };
  }

  static toBudgetDomain(dto: TokenBudgetResponseDto): TokenBudget {
    return {
      id: dto.id,
      userId: dto.user_id,
      period: dto.period,
      maxBudgetTokens: dto.max_budget_tokens,
      usedPromptTokens: dto.used_prompt_tokens,
      usedCompletionTokens: dto.used_completion_tokens,
      totalUsedTokens: dto.total_used_tokens,
      remainingTokens: dto.remaining_tokens,
      isLocked: dto.is_locked,
      lockReason: dto.lock_reason,
      createdAt: dto.created_at,
      updatedAt: dto.updated_at,
    };
  }

  static toSetBudgetDto(payload: SetTokenBudgetPayload): SetTokenBudgetRequestDto {
    return {
      user_id: payload.userId,
      period: payload.period?.trim() || null,
      max_budget_tokens: payload.maxBudgetTokens,
    };
  }

  /** Parsea un bloque SSE (`event: ...\ndata: ...`) emitido por /turns/stream */
  static parseSseFrame(rawBlock: string): AgentStreamEvent | null {
    const normalized = rawBlock.replace(/\r\n/g, '\n').trim();
    if (!normalized) {
      return null;
    }

    let eventName = 'message';
    const dataLines: string[] = [];

    for (const line of normalized.split('\n')) {
      if (line.startsWith(':')) {
        continue;
      }
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart());
      }
    }

    if (dataLines.length === 0) {
      return null;
    }

    let data: Record<string, unknown>;
    try {
      data = JSON.parse(dataLines.join('\n')) as Record<string, unknown>;
    } catch {
      return null;
    }

    switch (eventName) {
      case 'user_message':
        return {
          kind: 'user_message',
          id: String(data['id'] ?? ''),
          content: String(data['content'] ?? ''),
        };
      case 'tool_call':
        return {
          kind: 'tool_call',
          id: String(data['id'] ?? ''),
          name: String(data['name'] ?? ''),
          arguments:
            typeof data['arguments'] === 'object' && data['arguments'] !== null
              ? (data['arguments'] as Record<string, unknown>)
              : {},
        };
      case 'tool_result':
        return {
          kind: 'tool_result',
          id: String(data['id'] ?? ''),
          name: String(data['name'] ?? ''),
          result: String(data['result'] ?? ''),
        };
      case 'delta':
        return {
          kind: 'delta',
          content: String(data['content'] ?? ''),
        };
      case 'done':
        return {
          kind: 'done',
          assistantMessageId: String(data['assistant_message_id'] ?? ''),
          latencyMs: Number(data['latency_ms'] ?? 0),
          promptTokens: Number(data['prompt_tokens'] ?? 0),
          completionTokens: Number(data['completion_tokens'] ?? 0),
        };
      case 'error':
        return {
          kind: 'error',
          error: String(data['error'] ?? 'Error desconocido durante el stream.'),
        };
      default:
        return null;
    }
  }
}
