import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import {
  MultiAgentOrchestrationResult,
  OrchestrateMultiAgentPayload,
} from '@agents/domain/agent-model';
import { AgentRepository } from '@agents/domain/agent-repository';

@Service({ autoProvided: false })
export class OrchestrateMultiAgentUsecase {
  private readonly repository = inject(AgentRepository);

  execute(payload: OrchestrateMultiAgentPayload): Observable<MultiAgentOrchestrationResult> {
    return this.repository.orchestrate(payload);
  }
}
