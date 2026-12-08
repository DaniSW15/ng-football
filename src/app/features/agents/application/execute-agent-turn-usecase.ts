import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { AgentTurnResult, ExecuteAgentTurnPayload } from '@agents/domain/agent-model';
import { AgentRepository } from '@agents/domain/agent-repository';

@Service({ autoProvided: false })
export class ExecuteAgentTurnUsecase {
  private readonly repository = inject(AgentRepository);

  execute(sessionId: string, payload: ExecuteAgentTurnPayload): Observable<AgentTurnResult> {
    return this.repository.executeTurn(sessionId, payload);
  }
}
