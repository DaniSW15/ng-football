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
  CreateRosterFormModel,
  CreateRosterPayload,
} from '@rosters/domain/roster-model';
import {
  createRosterSchema,
  toCreateRosterPayload,
} from '@rosters/presentation/schemas/roster-schema';

@Component({
  selector: 'app-roster-form',
  standalone: true,
  imports: [FormField, FormRoot],
  templateUrl: './roster-form.html',
  styleUrl: './roster-form.scss',
})
export class RosterForm {
  readonly players = input.required<Player[]>();
  readonly teamId = input.required<string>();
  readonly seasonId = input.required<string>();
  readonly teamName = input<string | null>(null);
  readonly seasonName = input<string | null>(null);
  readonly submitRoster =
    input.required<
      (payload: CreateRosterPayload) => Promise<{ kind: string; message: string } | void>
    >();

  private readonly formElement =
    viewChild<ElementRef<HTMLFormElement>>('formEl');

  readonly rosterModel = signal<CreateRosterFormModel>({
    playerId: '',
    startDate: '',
    endDate: '',
    shirtNumber: '',
  });

  readonly rosterForm = form(this.rosterModel, createRosterSchema, {
    submission: {
      action: async (field) => {
        const payload = toCreateRosterPayload(
          field().value(),
          this.teamId(),
          this.seasonId()
        );
        const error = await this.submitRoster()(payload);
        if (!error) {
          this.rosterModel.set({
            playerId: '',
            startDate: '',
            endDate: '',
            shirtNumber: '',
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

  getPlayerLabel(player: Player): string {
    return `${getPlayerDisplayName(player)} (${player.primaryPosition})`;
  }
}
