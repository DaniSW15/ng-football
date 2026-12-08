import {
  Component,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { Team } from '@teams/domain/team.model';
import {
  ScheduleMatchFormModel,
  ScheduleMatchPayload,
} from '@matches/domain/match-model';
import { toIsoUtcDatetime } from '@matches/domain/match-labels.utils';
import { scheduleMatchSchema } from '@matches/presentation/schemas/match.schema';

@Component({
  selector: 'app-match-form',
  standalone: true,
  imports: [FormField, FormRoot],
  templateUrl: './match-form.html',
  styleUrl: './match-form.scss',
})
export class MatchForm {
  readonly teams = input.required<Team[]>();
  readonly seasonId = input.required<string>();
  readonly seasonName = input<string | null>(null);
  readonly submitSchedule =
    input.required<
      (payload: ScheduleMatchPayload) => Promise<{ kind: string; message: string } | void>
    >();

  private readonly formElement =
    viewChild<ElementRef<HTMLFormElement>>('formEl');

  readonly matchModel = signal<ScheduleMatchFormModel>({
    homeTeamId: '',
    awayTeamId: '',
    kickoffAt: '',
    matchday: '',
  });

  readonly matchForm = form(this.matchModel, scheduleMatchSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        const matchdayText = val.matchday.trim();
        const payload: ScheduleMatchPayload = {
          seasonId: this.seasonId(),
          homeTeamId: val.homeTeamId,
          awayTeamId: val.awayTeamId,
          kickoffAt: toIsoUtcDatetime(val.kickoffAt),
          matchday: matchdayText.length > 0 ? Number(matchdayText) : null,
        };

        const error = await this.submitSchedule()(payload);
        if (!error) {
          this.matchModel.set({
            homeTeamId: '',
            awayTeamId: '',
            kickoffAt: '',
            matchday: '',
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
