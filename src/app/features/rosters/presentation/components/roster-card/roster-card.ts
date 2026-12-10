import { Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { Player } from '@players/domain/player-model';
import { getPlayerDisplayName } from '@players/domain/player-labels.utils';
import { Roster, UpdateRosterPayload } from '@rosters/domain/roster-model';
import { formatCalendarDate } from '@rosters/domain/roster-date.utils';
import {
  CloseRosterPeriodFormModel,
  closeRosterSchema,
} from '@rosters/presentation/schemas/roster-schema';

@Component({
  selector: 'app-roster-card',
  standalone: true,
  imports: [DatePipe, FormField, FormRoot],
  templateUrl: './roster-card.html',
  styleUrl: './roster-card.scss',
})
export class RosterCard {
  readonly membership = input.required<Roster>();
  readonly player = input<Player | null>(null);
  readonly submitClose =
    input.required<
      (
        membershipId: string,
        payload: UpdateRosterPayload,
      ) => Promise<{ kind: string; message: string } | void>
    >();

  private readonly closeFormElement = viewChild<ElementRef<HTMLFormElement>>('closeFormEl');

  readonly closing = signal(false);
  readonly closeModel = signal<CloseRosterPeriodFormModel>({
    startDate: '',
    endDate: '',
  });

  readonly closeForm = form(this.closeModel, closeRosterSchema, {
    submission: {
      action: async (field) => {
        const endDate = field().value().endDate.trim();
        const error = await this.submitClose()(this.membership().id, {
          endDate,
        });
        if (!error) {
          this.closing.set(false);
        }
        return error;
      },
      onInvalid: () => {
        queueMicrotask(() => {
          const firstInvalid =
            this.closeFormElement()?.nativeElement.querySelector<HTMLElement>(
              '[aria-invalid="true"]',
            );
          firstInvalid?.focus();
        });
      },
    },
  });

  getPlayerName(): string {
    const resolved = this.player();
    return resolved ? getPlayerDisplayName(resolved) : this.membership().playerId;
  }

  formatDate(isoDate: string): string {
    return formatCalendarDate(isoDate);
  }

  startClose(): void {
    const current = this.membership();
    this.closeModel.set({
      startDate: current.startDate,
      endDate: '',
    });
    this.closing.set(true);
  }

  cancelClose(): void {
    this.closing.set(false);
  }
}
