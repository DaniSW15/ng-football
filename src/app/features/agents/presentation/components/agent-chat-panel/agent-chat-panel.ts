import { DatePipe, JsonPipe } from '@angular/common';
import { Component, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import {
  AGENT_CODES,
  AgentCode,
  AgentMessage,
  AgentProfile,
  AgentSession,
  AgentTurnFormModel,
  CreateAgentSessionFormModel,
  CreateAgentSessionPayload,
  StreamingToolTrace,
} from '@agents/domain/agent-model';
import { getAgentCodeIcon, getAgentCodeLabel } from '@agents/domain/agent-labels.utils';
import {
  agentTurnSchema,
  createAgentSessionSchema,
  parseContextMetadataJson,
} from '@agents/presentation/schemas/agent.schema';
import { TurnMetricsSummary } from '@agents/presentation/state/agents-store';

@Component({
  selector: 'app-agent-chat-panel',
  standalone: true,
  imports: [DatePipe, JsonPipe, FormField, FormRoot],
  templateUrl: './agent-chat-panel.html',
  styleUrl: './agent-chat-panel.scss',
})
export class AgentChatPanel {
  readonly profiles = input.required<AgentProfile[]>();
  readonly sessions = input.required<AgentSession[]>();
  readonly selectedSessionId = input<string | null>(null);
  readonly selectedProfile = input<AgentProfile | null>(null);
  readonly messages = input.required<AgentMessage[]>();
  readonly loadingMessages = input(false);
  readonly mutating = input(false);
  readonly isStreaming = input(false);
  readonly streamingUserMessage = input<{ id: string; content: string } | null>(null);
  readonly streamingAssistantText = input('');
  readonly streamingToolCalls = input<StreamingToolTrace[]>([]);
  readonly lastTurnMetrics = input<TurnMetricsSummary | null>(null);

  readonly createSessionSubmit =
    input.required<
      (payload: CreateAgentSessionPayload) => Promise<{ kind: string; message: string } | void>
    >();
  readonly sendSyncSubmit =
    input.required<(message: string) => Promise<{ kind: string; message: string } | void>>();

  readonly sessionSelected = output<string>();
  readonly sendStreamRequested = output<string>();
  readonly cancelStreamRequested = output<void>();

  readonly useStreaming = signal(true);
  readonly agentCodes = AGENT_CODES;
  protected readonly getCodeLabel = getAgentCodeLabel;
  protected readonly getCodeIcon = getAgentCodeIcon;

  private readonly sessionFormEl = viewChild<ElementRef<HTMLFormElement>>('sessionFormEl');
  private readonly turnFormEl = viewChild<ElementRef<HTMLFormElement>>('turnFormEl');

  readonly sessionModel = signal<CreateAgentSessionFormModel>({
    agentCode: 'scout',
    title: '',
    contextMetadataJson: '',
  });

  readonly turnModel = signal<AgentTurnFormModel>({
    message: '',
  });

  readonly sessionForm = form(this.sessionModel, createAgentSessionSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        const error = await this.createSessionSubmit()({
          agentCode: val.agentCode as AgentCode,
          title: val.title.trim() || null,
          contextMetadata: parseContextMetadataJson(val.contextMetadataJson),
        });
        if (!error) {
          this.sessionModel.set({
            agentCode: val.agentCode,
            title: '',
            contextMetadataJson: '',
          });
          field().reset();
        }
        return error;
      },
      onInvalid: () => this.focusFirstInvalid(this.sessionFormEl()),
    },
  });

  readonly turnForm = form(this.turnModel, agentTurnSchema, {
    submission: {
      action: async (field) => {
        const msg = field().value().message.trim();
        if (this.useStreaming()) {
          this.sendStreamRequested.emit(msg);
          this.turnModel.set({ message: '' });
          field().reset();
          return;
        }
        const error = await this.sendSyncSubmit()(msg);
        if (!error) {
          this.turnModel.set({ message: '' });
          field().reset();
        }
        return error;
      },
      onInvalid: () => this.focusFirstInvalid(this.turnFormEl()),
    },
  });

  onToggleStreaming(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.useStreaming.set(checked);
  }

  private focusFirstInvalid(el?: ElementRef<HTMLFormElement>): void {
    queueMicrotask(() => {
      const firstInvalid = el?.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]');
      firstInvalid?.focus();
    });
  }
}
