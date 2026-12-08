import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AgentRepository } from '@agents/domain/agent-repository';
import { GetAgentProfilesUsecase } from './get-agent-profiles-usecase';
import { GetAgentSessionsUsecase } from './get-agent-sessions-usecase';
import { CreateAgentSessionUsecase } from './create-agent-session-usecase';
import { GetSessionMessagesUsecase } from './get-session-messages-usecase';
import { ExecuteAgentTurnUsecase } from './execute-agent-turn-usecase';
import { StreamAgentTurnUsecase } from './stream-agent-turn-usecase';
import { OrchestrateMultiAgentUsecase } from './orchestrate-multi-agent-usecase';
import { GetMyBudgetUsecase } from './get-my-budget-usecase';
import { SetTokenBudgetUsecase } from './set-token-budget-usecase';
import { UnlockTokenBudgetUsecase } from './unlock-token-budget-usecase';

describe('Agents Application Usecases', () => {
  const repoMock = {
    getProfiles: vi.fn().mockReturnValue(of([])),
    getSessions: vi.fn().mockReturnValue(of([])),
    createSession: vi.fn().mockReturnValue(of({})),
    getSessionMessages: vi.fn().mockReturnValue(of([])),
    executeTurn: vi.fn().mockReturnValue(of({})),
    streamTurn: vi.fn().mockReturnValue(of()),
    orchestrate: vi.fn().mockReturnValue(of({})),
    getMyBudget: vi.fn().mockReturnValue(of({})),
    setBudget: vi.fn().mockReturnValue(of({})),
    unlockBudget: vi.fn().mockReturnValue(of({})),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: AgentRepository, useValue: repoMock },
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
      ],
    });
  });

  it('should delegate all agent and budget operations to AgentRepository', () => {
    TestBed.inject(GetAgentProfilesUsecase).execute().subscribe();
    TestBed.inject(GetAgentSessionsUsecase).execute().subscribe();
    TestBed.inject(CreateAgentSessionUsecase).execute({ agentCode: 'scout' }).subscribe();
    TestBed.inject(GetSessionMessagesUsecase).execute('s1').subscribe();
    TestBed.inject(ExecuteAgentTurnUsecase).execute('s1', { message: 'hola' }).subscribe();
    TestBed.inject(StreamAgentTurnUsecase).execute('s1', { message: 'hola' }).subscribe();
    TestBed.inject(OrchestrateMultiAgentUsecase).execute({ query: 'q' }).subscribe();
    TestBed.inject(GetMyBudgetUsecase).execute().subscribe();
    TestBed.inject(SetTokenBudgetUsecase)
      .execute({ userId: 'u1', maxBudgetTokens: 1000 })
      .subscribe();
    TestBed.inject(UnlockTokenBudgetUsecase).execute('u1').subscribe();

    expect(repoMock.getProfiles).toHaveBeenCalledTimes(1);
    expect(repoMock.getSessions).toHaveBeenCalledTimes(1);
    expect(repoMock.createSession).toHaveBeenCalledWith({ agentCode: 'scout' });
    expect(repoMock.getSessionMessages).toHaveBeenCalledWith('s1');
    expect(repoMock.executeTurn).toHaveBeenCalledWith('s1', { message: 'hola' });
    expect(repoMock.streamTurn).toHaveBeenCalledWith('s1', { message: 'hola' });
    expect(repoMock.orchestrate).toHaveBeenCalledWith({ query: 'q' });
    expect(repoMock.getMyBudget).toHaveBeenCalledTimes(1);
    expect(repoMock.setBudget).toHaveBeenCalledWith({
      userId: 'u1',
      maxBudgetTokens: 1000,
    });
    expect(repoMock.unlockBudget).toHaveBeenCalledWith('u1');
  });
});
