import { Provider } from '@angular/core';
import { AuthRepository } from '@auth/domain/auth-repository';
import { AuthHttpAdapter } from '@auth/infrastructure/auth-http-adapter';
import { AgentRepository } from '@agents/domain/agent-repository';
import { AgentHttpAdapter } from '@agents/infrastructure/agent-http-adapter';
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
import { AgentsStore } from '@agents/presentation/state/agents-store';

export const AGENTS_PROVIDERS: Provider[] = [
  { provide: AgentRepository, useClass: AgentHttpAdapter },
  { provide: AuthRepository, useClass: AuthHttpAdapter },
  GetAgentProfilesUsecase,
  GetAgentSessionsUsecase,
  CreateAgentSessionUsecase,
  GetSessionMessagesUsecase,
  ExecuteAgentTurnUsecase,
  StreamAgentTurnUsecase,
  OrchestrateMultiAgentUsecase,
  GetMyBudgetUsecase,
  SetTokenBudgetUsecase,
  UnlockTokenBudgetUsecase,
  AgentsStore,
];
