import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { AgentSession } from '@agents/domain/agent-model';
import { AgentRepository } from '@agents/domain/agent-repository';

@Service({ autoProvided: false })
export class GetAgentSessionsUsecase {
  private readonly repository = inject(AgentRepository);

  execute(): Observable<AgentSession[]> {
    return this.repository.getSessions();
  }
}
