import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AgentsPage } from './agents-page';
import { AgentsStore } from '@agents/presentation/state/agents-store';

describe('AgentsPage', () => {
  let fixture: ComponentFixture<AgentsPage>;
  let component: AgentsPage;
  let loadDashboardSpy: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    loadDashboardSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [AgentsPage],
      providers: [
        provideRouter([]),
        {
          provide: AgentsStore,
          useValue: {
            profiles: signal([]),
            sessions: signal([]),
            selectedSessionId: signal(null),
            selectedSessionProfile: signal(null),
            messages: signal([]),
            isMessagesLoading: signal(false),
            initialLoading: signal(false),
            mutating: signal(false),
            orchestrating: signal(false),
            isStreaming: signal(false),
            streamingUserMessage: signal(null),
            streamingAssistantText: signal(''),
            streamingToolCalls: signal([]),
            lastTurnMetrics: signal(null),
            orchestrationResult: signal(null),
            budget: signal(null),
            isAdmin: signal(false),
            canExecuteAgents: signal(true),
            currentUserId: signal('u1'),
            error: signal(null),
            successMessage: signal(null),
            loadDashboard: loadDashboardSpy,
            selectSession: vi.fn(),
            createSession: async () => undefined,
            sendTurnStream: vi.fn(),
            sendTurnSync: async () => undefined,
            cancelStream: vi.fn(),
            orchestrate: async () => undefined,
            refreshBudget: vi.fn(),
            setUserBudget: async () => undefined,
            unlockUserBudget: async () => undefined,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AgentsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load dashboard on init and switch tabs via click and ArrowRight', () => {
    expect(loadDashboardSpy).toHaveBeenCalledTimes(1);
    expect(component.activeTab()).toBe('chat');

    const tablist = fixture.nativeElement.querySelector('[role="tablist"]') as HTMLElement;
    tablist.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();

    expect(component.activeTab()).toBe('orchestrate');

    const finopsTab = fixture.nativeElement.querySelector('#tab-finops') as HTMLButtonElement;
    finopsTab.click();
    fixture.detectChanges();

    expect(component.activeTab()).toBe('finops');
    expect(finopsTab.getAttribute('aria-selected')).toBe('true');
  });
});
