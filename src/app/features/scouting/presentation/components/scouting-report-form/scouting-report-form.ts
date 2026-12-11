import { Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { focusFirstInvalidControl } from '@shared';
import { Player } from '@players/domain/player-model';
import { getPlayerDisplayName } from '@players/domain/player-labels.utils';
import {
  CreateScoutingReportFormModel,
  CreateScoutingReportPayload,
} from '@scouting/domain/scouting-model';
import { parseTagsInput } from '@scouting/domain/scouting-labels.utils';
import { createScoutingReportSchema } from '@scouting/presentation/schemas/scouting.schema';

@Component({
  selector: 'app-scouting-report-form',
  standalone: true,
  imports: [FormField, FormRoot],
  templateUrl: './scouting-report-form.html',
  styleUrl: './scouting-report-form.scss',
})
export class ScoutingReportForm {
  readonly players = input<Player[]>([]);
  readonly submitReport =
    input.required<
      (payload: CreateScoutingReportPayload) => Promise<{ kind: string; message: string } | void>
    >();

  protected readonly getPlayerLabel = getPlayerDisplayName;

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('reportFormEl');

  readonly reportModel = signal<CreateScoutingReportFormModel>({
    title: '',
    content: '',
    playerId: '',
    matchId: '',
    author: 'Chief Scout',
    summary: '',
    tagsText: '',
  });

  readonly reportForm = form(this.reportModel, createScoutingReportSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        const error = await this.submitReport()({
          title: val.title.trim(),
          content: val.content.trim(),
          playerId: val.playerId.trim() || null,
          matchId: val.matchId.trim() || null,
          author: val.author.trim() || 'Chief Scout',
          summary: val.summary.trim() || null,
          tags: parseTagsInput(val.tagsText),
        });
        if (!error) {
          this.reportModel.set({
            title: '',
            content: '',
            playerId: '',
            matchId: '',
            author: 'Chief Scout',
            summary: '',
            tagsText: '',
          });
          field().reset();
        }
        return error;
      },
      onInvalid: () => focusFirstInvalidControl(this.formEl()),
    },
  });
}
