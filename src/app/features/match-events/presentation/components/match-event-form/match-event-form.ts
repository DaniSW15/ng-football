import {
  Component,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { Player } from '@players/domain/player-model';
import { getPlayerDisplayName } from '@players/domain/player-labels.utils';
import {
  EVENT_TYPES,
  RecordMatchEventFormModel,
  RecordMatchEventPayload,
} from '@match-events/domain/match-event-model';
import {
  getEventTypeIcon,
  getEventTypeLabel,
} from '@match-events/domain/match-event-labels.utils';
import {
  parseEventDetailJson,
  recordMatchEventSchema,
} from '@match-events/presentation/schemas/match-event.schema';

export interface MatchTeamOption {
  readonly id: string;
  readonly name: string;
}

@Component({
  selector: 'app-match-event-form',
  standalone: true,
  imports: [FormField, FormRoot],
  templateUrl: './match-event-form.html',
  styleUrl: './match-event-form.scss',
})
export class MatchEventForm {
  readonly teamOptions = input.required<MatchTeamOption[]>();
  readonly players = input<Player[]>([]);
  readonly submitRecord =
    input.required<
      (
        payload: RecordMatchEventPayload
      ) => Promise<{ kind: string; message: string } | void>
    >();

  readonly eventTypes = EVENT_TYPES;
  protected readonly getEventLabel = getEventTypeLabel;
  protected readonly getEventIcon = getEventTypeIcon;
  protected readonly getPlayerLabel = getPlayerDisplayName;

  private readonly formElement =
    viewChild<ElementRef<HTMLFormElement>>('eventFormEl');

  readonly eventModel = signal<RecordMatchEventFormModel>({
    eventType: 'goal',
    minute: '0',
    extraMinute: '0',
    teamId: '',
    playerId: '',
    relatedPlayerId: '',
    detailJson: '',
  });

  readonly eventForm = form(this.eventModel, recordMatchEventSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        const extraRaw = val.extraMinute.trim();
        const payload: RecordMatchEventPayload = {
          eventType: val.eventType,
          minute: Number(val.minute.trim()),
          extraMinute: extraRaw ? Number(extraRaw) : 0,
          teamId: val.teamId.trim() || null,
          playerId: val.playerId.trim() || null,
          relatedPlayerId: val.relatedPlayerId.trim() || null,
          detail: parseEventDetailJson(val.detailJson),
        };

        const error = await this.submitRecord()(payload);
        if (!error) {
          this.eventModel.set({
            eventType: 'goal',
            minute: '0',
            extraMinute: '0',
            teamId: val.teamId,
            playerId: '',
            relatedPlayerId: '',
            detailJson: '',
          });
          field().reset();
        }
        return error;
      },
      onInvalid: () => {
        queueMicrotask(() => {
          const firstInvalid = this.formElement()?.nativeElement.querySelector<
            HTMLElement
          >('[aria-invalid="true"]');
          firstInvalid?.focus();
        });
      },
    },
  });
}
