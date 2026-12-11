import { Component, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { focusFirstInvalidControl } from '@shared';
import { Player } from '@players/domain/player-model';
import { getPlayerDisplayName } from '@players/domain/player-labels.utils';
import {
  SearchScoutingFormModel,
  SearchScoutingReportsPayload,
} from '@scouting/domain/scouting-model';
import { searchScoutingSchema } from '@scouting/presentation/schemas/scouting.schema';

@Component({
  selector: 'app-scouting-search-bar',
  standalone: true,
  imports: [FormField, FormRoot],
  templateUrl: './scouting-search-bar.html',
  styleUrl: './scouting-search-bar.scss',
})
export class ScoutingSearchBar {
  readonly players = input<Player[]>([]);
  readonly searching = input(false);
  readonly isSearchActive = input(false);

  readonly searchSubmitted = output<SearchScoutingReportsPayload>();
  readonly clearRequested = output<void>();

  protected readonly getPlayerLabel = getPlayerDisplayName;

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('searchFormEl');

  readonly searchModel = signal<SearchScoutingFormModel>({
    query: '',
    topK: '5',
    playerId: '',
  });

  readonly searchForm = form(this.searchModel, searchScoutingSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        this.searchSubmitted.emit({
          query: val.query.trim(),
          topK: Number(val.topK.trim()),
          playerId: val.playerId.trim() || null,
        });
      },
      onInvalid: () => focusFirstInvalidControl(this.formEl()),
    },
  });

  onClear(): void {
    this.searchModel.set({
      query: '',
      topK: '5',
      playerId: '',
    });
    this.searchForm().reset();
    this.clearRequested.emit();
  }
}
