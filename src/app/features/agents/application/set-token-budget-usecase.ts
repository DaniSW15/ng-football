import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { SetTokenBudgetPayload, TokenBudget } from '@agents/domain/agent-model';
import { AgentRepository } from '@agents/domain/agent-repository';

@Service({ autoProvided: false })
export class SetTokenBudgetUsecase {
  private readonly repository = inject(AgentRepository);

  execute(payload: SetTokenBudgetPayload): Observable<TokenBudget> {
    return this.repository.setBudget(payload);
  }
}
