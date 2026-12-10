import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AccessControlService } from '@core';
import { ErrorMessage, focusFirstInvalidControl, PageHeader, ReadonlyNotice } from '@shared';
import {
  FinishMatchFormModel,
  RescheduleMatchFormModel,
  UpdateScoreFormModel,
} from '@matches/domain/match-model';
import {
  getMatchStatusLabel,
  toIsoUtcDatetime,
  toLocalDatetimeInputValue,
} from '@matches/domain/match-labels.utils';
import {
  finishMatchSchema,
  rescheduleMatchSchema,
  updateScoreSchema,
} from '@matches/presentation/schemas/match.schema';
import { MatchesStore } from '@matches/presentation/state/matches-store';
import { RecordMatchEventPayload } from '@match-events/domain/match-event-model';
import { MatchEventsStore } from '@match-events/presentation/state/match-events-store';
import { MatchLiveBanner } from '@match-events/presentation/components/match-live-banner/match-live-banner';
import {
  MatchEventForm,
  MatchTeamOption,
} from '@match-events/presentation/components/match-event-form/match-event-form';
import { MatchTimeline } from '@match-events/presentation/components/match-timeline/match-timeline';

@Component({
  selector: 'app-match-detail',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    FormField,
    FormRoot,
    PageHeader,
    ErrorMessage,
    ReadonlyNotice,
    MatchLiveBanner,
    MatchEventForm,
    MatchTimeline,
  ],
  templateUrl: './match-detail.html',
  styleUrl: './match-detail.scss',
})
export class MatchDetailPage implements OnInit {
  protected readonly store = inject(MatchesStore);
  protected readonly eventsStore = inject(MatchEventsStore);
  private readonly access = inject(AccessControlService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly canWriteMatches = computed(() => this.access.hasPermission('matches:write'));
  readonly canWriteEvents = computed(() => this.access.hasPermission('match_events:write'));

  private readonly matchId = signal('');

  private readonly rescheduleFormEl = viewChild<ElementRef<HTMLFormElement>>('rescheduleFormEl');
  private readonly scoreFormEl = viewChild<ElementRef<HTMLFormElement>>('scoreFormEl');
  private readonly finishFormEl = viewChild<ElementRef<HTMLFormElement>>('finishFormEl');

  readonly canStart = computed(() => {
    const status = this.store.selectedMatch()?.status;
    return status === 'scheduled' || status === 'postponed' || status === 'suspended';
  });

  readonly canReschedule = computed(() => {
    const status = this.store.selectedMatch()?.status;
    return status === 'scheduled' || status === 'postponed';
  });

  readonly canUpdateScore = computed(() => this.store.selectedMatch()?.status === 'live');

  readonly canFinish = computed(() => {
    const status = this.store.selectedMatch()?.status;
    return status === 'scheduled' || status === 'live';
  });

  readonly matchTeamOptions = computed<MatchTeamOption[]>(() => {
    const match = this.store.selectedMatch();
    if (!match) {
      return [];
    }
    return [
      { id: match.homeTeamId, name: this.getTeamName(match.homeTeamId) },
      { id: match.awayTeamId, name: this.getTeamName(match.awayTeamId) },
    ];
  });

  readonly submitRecordEvent = (payload: RecordMatchEventPayload) =>
    this.eventsStore.recordEvent(this.matchId(), payload);

  readonly rescheduleModel = signal<RescheduleMatchFormModel>({
    kickoffAt: '',
    matchday: '',
  });

  readonly scoreModel = signal<UpdateScoreFormModel>({
    homeScore: '0',
    awayScore: '0',
  });

  readonly finishModel = signal<FinishMatchFormModel>({
    homeScore: '',
    awayScore: '',
  });

  readonly rescheduleForm = form(this.rescheduleModel, rescheduleMatchSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        const dayText = val.matchday.trim();
        return this.store.rescheduleMatch(this.matchId(), {
          kickoffAt: toIsoUtcDatetime(val.kickoffAt),
          matchday: dayText.length > 0 ? Number(dayText) : null,
        });
      },
      onInvalid: () => focusFirstInvalidControl(this.rescheduleFormEl()),
    },
  });

  readonly scoreForm = form(this.scoreModel, updateScoreSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        return this.store.updateScore(this.matchId(), {
          homeScore: Number(val.homeScore.trim()),
          awayScore: Number(val.awayScore.trim()),
        });
      },
      onInvalid: () => focusFirstInvalidControl(this.scoreFormEl()),
    },
  });

  readonly finishForm = form(this.finishModel, finishMatchSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        const homeText = val.homeScore.trim();
        const awayText = val.awayScore.trim();
        const current = this.store.selectedMatch();
        if (current && current.score === null && (!homeText || !awayText)) {
          return {
            kind: 'scoreRequired',
            message:
              'Para finalizar un partido sin marcador previo debes indicar el resultado final.',
          };
        }
        return this.store.finishMatch(this.matchId(), {
          homeScore: homeText.length > 0 ? Number(homeText) : null,
          awayScore: awayText.length > 0 ? Number(awayText) : null,
        });
      },
      onInvalid: () => focusFirstInvalidControl(this.finishFormEl()),
    },
  });

  constructor() {
    effect(() => {
      const match = this.store.selectedMatch();
      if (!match) {
        return;
      }
      this.rescheduleModel.set({
        kickoffAt: toLocalDatetimeInputValue(match.kickoffAt),
        matchday: match.matchday !== null ? String(match.matchday) : '',
      });
      this.scoreModel.set({
        homeScore: match.score ? String(match.score.home) : '0',
        awayScore: match.score ? String(match.score.away) : '0',
      });
      this.finishModel.set({
        homeScore: match.score ? String(match.score.home) : '',
        awayScore: match.score ? String(match.score.away) : '',
      });
    });
  }

  ngOnInit(): void {
    this.eventsStore.liveUpdates$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => this.store.applyLiveEvent(event));

    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('matchId');
      if (id) {
        this.matchId.set(id);
        this.store.loadMatchDetail(id);
        this.eventsStore.loadMatchEvents(id);
      }
    });
  }

  getTeamName(teamId: string): string {
    return this.store.teamById().get(teamId)?.name ?? teamId;
  }

  getStatusText(): string {
    const status = this.store.selectedMatch()?.status;
    return status ? getMatchStatusLabel(status) : '';
  }

  onStartMatch(): void {
    const id = this.matchId();
    if (id) {
      void this.store.startMatch(id);
    }
  }
}
