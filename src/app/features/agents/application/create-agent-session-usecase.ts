import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { AgentSession, CreateAgentSessionPayload } from '@agents/domain/agent-model';
import { AgentRepository } from '@agents/domain/agent-repository';

@Service({ autoProvided: false })
export class CreateAgentSessionUsecase {
  private readonly repository = inject(AgentRepository);

  execute(payload: CreateAgentSessionPayload): Observable<AgentSession> {
    return this.repository.createSession(payload);
  }
}
