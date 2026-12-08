import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AgentOrchestratorPanel } from './agent-orchestrator-panel';

describe('AgentOrchestratorPanel', () => {
  let fixture: ComponentFixture<AgentOrchestratorPanel>;
  let component: AgentOrchestratorPanel;
  let orchestrateSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    orchestrateSpy = vi.fn().mockResolvedValue(undefined);

    await TestBed.configureTestingModule({
      imports: [AgentOrchestratorPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(AgentOrchestratorPanel);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('submitOrchestrate', orchestrateSpy);
    fixture.detectChanges();
  });

  it('should toggle target agents and submit orchestration query', async () => {
    component.toggleTargetAgent('scout');
    component.toggleTargetAgent('sports_sql');
    component.queryModel.set({ query: 'Compara goles y scouting' });
    fixture.detectChanges();

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(orchestrateSpy).toHaveBeenCalledWith({
      query: 'Compara goles y scouting',
      targetAgents: ['scout', 'sports_sql'],
    });
  });

  it('should render orchestration summary and delegated subtasks', () => {
    fixture.componentRef.setInput('result', {
      sessionId: 'sess-9',
      summary: 'Síntesis consolidada final',
      delegatedResults: [
        {
          targetAgent: 'scout',
          subtask: 'Buscar informes',
          status: 'completed',
          response: 'Jugador destacado',
          toolCallsExecuted: ['search_scouting_reports'],
        },
      ],
      totalLatencyMs: 2450,
    });
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Síntesis consolidada final');
    expect(text).toContain('search_scouting_reports');
    expect(text).toContain('2450 ms');
  });
});
