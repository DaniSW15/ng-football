import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { AgentMessage } from '@agents/domain/agent-model';
import { AgentRepository } from '@agents/domain/agent-repository';

@Service({ autoProvided: false })
export class GetSessionMessagesUsecase {
  private readonly repository = inject(AgentRepository);

  execute(sessionId: string): Observable<AgentMessage[]> {
    return this.repository.getSessionMessages(sessionId);
  }
}
