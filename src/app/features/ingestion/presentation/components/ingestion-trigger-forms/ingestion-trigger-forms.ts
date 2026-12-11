import { Component, effect, input, output, signal, viewChild, ElementRef } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { focusFirstInvalidControl } from '@shared';
import { Competition } from '@competitions/domain/competition-model';
import { Season } from '@seasons/domain/season-model';
import { Match } from '@matches/domain/match-model';
import { Team } from '@teams/domain/team.model';
import {
  INGESTION_SOURCES,
  IngestFixturesFormModel,
  IngestMatchResultFormModel,
  IngestMatchResultPayload,
  IngestSeasonFixturesPayload,
} from '@ingestion/domain/ingestion-model';
import { getIngestionSourceLabel } from '@ingestion/domain/ingestion-labels.utils';
import {
  ingestFixturesSchema,
  ingestMatchResultSchema,
} from '@ingestion/presentation/schemas/ingestion.schema';

@Component({
  selector: 'app-ingestion-trigger-forms',
  standalone: true,
  imports: [FormField, FormRoot],
  templateUrl: './ingestion-trigger-forms.html',
  styleUrl: './ingestion-trigger-forms.scss',
})
export class IngestionTriggerForms {
  readonly competitions = input<Competition[]>([]);
  readonly seasons = input<Season[]>([]);
  readonly matches = input<Match[]>([]);
  readonly teamById = input<Map<string, Team>>(new Map());
  readonly selectedCompetitionId = input<string | null>(null);
  readonly selectedSeasonId = input<string | null>(null);
  readonly selectedMatchId = input<string | null>(null);
  readonly mutating = input(false);
  readonly referenceLoading = input(false);
  readonly referenceError = input<string | null>(null);

  readonly submitFixtures =
    input.required<
      (payload: IngestSeasonFixturesPayload) => Promise<{ kind: string; message: string } | void>
    >();
  readonly submitMatchResult =
    input.required<
      (payload: IngestMatchResultPayload) => Promise<{ kind: string; message: string } | void>
    >();

  readonly competitionSelected = output<string>();
  readonly seasonSelected = output<string>();
  readonly matchSelected = output<string>();
  readonly reloadReference = output<void>();

  protected readonly sources = INGESTION_SOURCES;
  protected readonly getSourceLabel = getIngestionSourceLabel;

  private readonly fixturesFormEl = viewChild<ElementRef<HTMLFormElement>>('fixturesFormEl');
  private readonly matchFormEl = viewChild<ElementRef<HTMLFormElement>>('matchFormEl');

  readonly fixturesModel = signal<IngestFixturesFormModel>({
    seasonId: '',
    source: 'mock',
  });

  readonly matchResultModel = signal<IngestMatchResultFormModel>({
    matchId: '',
    source: 'mock',
  });

  readonly fixturesForm = form(this.fixturesModel, ingestFixturesSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        const error = await this.submitFixtures()({
          seasonId: val.seasonId.trim(),
          source: val.source,
        });
        if (!error) {
          field().reset();
        }
        return error;
      },
      onInvalid: () => focusFirstInvalidControl(this.fixturesFormEl()),
    },
  });

  readonly matchResultForm = form(this.matchResultModel, ingestMatchResultSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        const error = await this.submitMatchResult()({
          matchId: val.matchId.trim(),
          source: val.source,
        });
        if (!error) {
          field().reset();
        }
        return error;
      },
      onInvalid: () => focusFirstInvalidControl(this.matchFormEl()),
    },
  });

  constructor() {
    effect(() => {
      const seasonId = this.selectedSeasonId();
      if (seasonId) {
        this.fixturesModel.update((current) => ({ ...current, seasonId }));
      }
    });

    effect(() => {
      const matchId = this.selectedMatchId();
      if (matchId) {
        this.matchResultModel.update((current) => ({ ...current, matchId }));
      }
    });
  }

  onCompetitionChange(event: Event): void {
    const id = (event.target as HTMLSelectElement).value;
    this.competitionSelected.emit(id);
  }

  onSeasonChange(event: Event): void {
    const id = (event.target as HTMLSelectElement).value;
    this.seasonSelected.emit(id);
  }

  onMatchChange(event: Event): void {
    const id = (event.target as HTMLSelectElement).value;
    this.matchSelected.emit(id);
  }

  formatMatchLabel(match: Match): string {
    const teams = this.teamById();
    const home = teams.get(match.homeTeamId)?.name ?? match.homeTeamId.slice(0, 8);
    const away = teams.get(match.awayTeamId)?.name ?? match.awayTeamId.slice(0, 8);
    const day = match.matchday ? `J${match.matchday} · ` : '';
    return `${day}${home} vs ${away} (${match.status})`;
  }
}
