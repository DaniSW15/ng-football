import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { AgentProfile } from '@agents/domain/agent-model';
import { AgentRepository } from '@agents/domain/agent-repository';

@Service({ autoProvided: false })
export class GetAgentProfilesUsecase {
  private readonly repository = inject(AgentRepository);

  execute(): Observable<AgentProfile[]> {
    return this.repository.getProfiles();
  }
}
