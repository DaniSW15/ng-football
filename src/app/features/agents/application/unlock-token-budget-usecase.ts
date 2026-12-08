import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { TokenBudget } from '@agents/domain/agent-model';
import { AgentRepository } from '@agents/domain/agent-repository';

@Service({ autoProvided: false })
export class UnlockTokenBudgetUsecase {
  private readonly repository = inject(AgentRepository);

  execute(userId: string): Observable<TokenBudget> {
    return this.repository.unlockBudget(userId);
  }
}
