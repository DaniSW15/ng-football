import { Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import {
  AGENT_CODES,
  AgentCode,
  MultiAgentOrchestrationResult,
  OrchestrateFormModel,
  OrchestrateMultiAgentPayload,
} from '@agents/domain/agent-model';
import { getAgentCodeIcon, getAgentCodeLabel } from '@agents/domain/agent-labels.utils';
import { orchestrateSchema } from '@agents/presentation/schemas/agent.schema';

@Component({
  selector: 'app-agent-orchestrator-panel',
  standalone: true,
  imports: [FormField, FormRoot],
  templateUrl: './agent-orchestrator-panel.html',
  styleUrl: './agent-orchestrator-panel.scss',
})
export class AgentOrchestratorPanel {
  readonly orchestrating = input(false);
  readonly result = input<MultiAgentOrchestrationResult | null>(null);
  readonly submitOrchestrate =
    input.required<
      (payload: OrchestrateMultiAgentPayload) => Promise<{ kind: string; message: string } | void>
    >();

  readonly agentCodes = AGENT_CODES;
  readonly selectedTargets = signal<AgentCode[]>([]);
  protected readonly getCodeLabel = getAgentCodeLabel;
  protected readonly getCodeIcon = getAgentCodeIcon;

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('orchestrateFormEl');

  readonly queryModel = signal<OrchestrateFormModel>({
    query: '',
  });

  readonly orchestrateForm = form(this.queryModel, orchestrateSchema, {
    submission: {
      action: async (field) => {
        const query = field().value().query.trim();
        const targets = this.selectedTargets();
        const error = await this.submitOrchestrate()({
          query,
          targetAgents: targets.length > 0 ? targets : null,
        });
        if (!error) {
          this.queryModel.set({ query: '' });
          field().reset();
        }
        return error;
      },
      onInvalid: () => {
        queueMicrotask(() => {
          const firstInvalid =
            this.formEl()?.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]');
          firstInvalid?.focus();
        });
      },
    },
  });

  toggleTargetAgent(code: AgentCode): void {
    this.selectedTargets.update((current) =>
      current.includes(code) ? current.filter((item) => item !== code) : [...current, code],
    );
  }
}
