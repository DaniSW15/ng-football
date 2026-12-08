import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { AgentStreamEvent, ExecuteAgentTurnPayload } from '@agents/domain/agent-model';
import { AgentRepository } from '@agents/domain/agent-repository';

@Service({ autoProvided: false })
export class StreamAgentTurnUsecase {
  private readonly repository = inject(AgentRepository);

  execute(sessionId: string, payload: ExecuteAgentTurnPayload): Observable<AgentStreamEvent> {
    return this.repository.streamTurn(sessionId, payload);
  }
}
