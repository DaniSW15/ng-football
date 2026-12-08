import { Component, ElementRef, inject, OnInit, signal, viewChildren } from '@angular/core';
import { ErrorMessage, PageHeader } from '@shared';
import {
  CreateAgentSessionPayload,
  OrchestrateMultiAgentPayload,
  SetTokenBudgetPayload,
} from '@agents/domain/agent-model';
import { AgentsStore } from '@agents/presentation/state/agents-store';
import { AgentChatPanel } from '@agents/presentation/components/agent-chat-panel/agent-chat-panel';
import { AgentOrchestratorPanel } from '@agents/presentation/components/agent-orchestrator-panel/agent-orchestrator-panel';
import { FinopsBudgetPanel } from '@agents/presentation/components/finops-budget-panel/finops-budget-panel';

export type AgentsTabId = 'chat' | 'orchestrate' | 'finops';

const TAB_ORDER: readonly AgentsTabId[] = ['chat', 'orchestrate', 'finops'];

@Component({
  selector: 'app-agents-page',
  standalone: true,
  imports: [PageHeader, ErrorMessage, AgentChatPanel, AgentOrchestratorPanel, FinopsBudgetPanel],
  templateUrl: './agents-page.html',
  styleUrl: './agents-page.scss',
})
export class AgentsPage implements OnInit {
  protected readonly store = inject(AgentsStore);
  readonly activeTab = signal<AgentsTabId>('chat');

  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');

  readonly createSessionSubmit = (payload: CreateAgentSessionPayload) =>
    this.store.createSession(payload);

  readonly sendSyncSubmit = (message: string) => this.store.sendTurnSync(message);

  readonly orchestrateSubmit = (payload: OrchestrateMultiAgentPayload) =>
    this.store.orchestrate(payload);

  readonly setBudgetSubmit = (payload: SetTokenBudgetPayload) => this.store.setUserBudget(payload);

  readonly unlockBudgetSubmit = (userId: string) => this.store.unlockUserBudget(userId);

  ngOnInit(): void {
    this.store.loadDashboard();
  }

  selectTab(tabId: AgentsTabId): void {
    this.activeTab.set(tabId);
    const index = TAB_ORDER.indexOf(tabId);
    const btn = this.tabButtons()[index]?.nativeElement;
    btn?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }

  onTabKeydown(event: KeyboardEvent): void {
    const currentIndex = TAB_ORDER.indexOf(this.activeTab());
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % TAB_ORDER.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = TAB_ORDER.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      this.selectTab(TAB_ORDER[nextIndex]);
      this.tabButtons()[nextIndex]?.nativeElement.focus();
    }
  }
}
