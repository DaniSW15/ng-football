import {
  Component,
  ElementRef,
  effect,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { focusFirstInvalidControl } from '@shared';
import { AgentSession } from '@agents/domain/agent-model';
import { Competition } from '@competitions/domain/competition-model';
import { Match } from '@matches/domain/match-model';
import { Player } from '@players/domain/player-model';
import { getPlayerDisplayName } from '@players/domain/player-labels.utils';
import { Season } from '@seasons/domain/season-model';
import { Team } from '@teams/domain/team.model';
import {
  REPORT_FORMATS,
  ReportFormat,
  ReportQuery,
  ReportSubjectType,
  ReportTargetFormModel,
} from '@reports/domain/report-model';
import { getReportFormatLabel } from '@reports/domain/report-labels.utils';
import { reportTargetSchema } from '@reports/presentation/schemas/report.schema';

interface SubjectTabItem {
  readonly type: ReportSubjectType;
  readonly id: string;
  readonly label: string;
  readonly icon: string;
}

@Component({
  selector: 'app-report-selector-panel',
  standalone: true,
  imports: [FormField, FormRoot],
  templateUrl: './report-selector-panel.html',
  styleUrl: './report-selector-panel.scss',
})
export class ReportSelectorPanel {
  readonly selectedSubjectType = input<ReportSubjectType>('player');
  readonly selectedFormat = input<ReportFormat>('markdown');
  readonly activeCatalogTargetId = input<string | null>(null);
  readonly players = input<Player[]>([]);
  readonly competitions = input<Competition[]>([]);
  readonly seasons = input<Season[]>([]);
  readonly matches = input<Match[]>([]);
  readonly agentSessions = input<AgentSession[]>([]);
  readonly teamById = input<Map<string, Team>>(new Map());
  readonly selectedPlayerId = input<string | null>(null);
  readonly selectedCompetitionId = input<string | null>(null);
  readonly selectedSeasonId = input<string | null>(null);
  readonly selectedMatchId = input<string | null>(null);
  readonly selectedSessionId = input<string | null>(null);
  readonly isGenerating = input(false);
  readonly referenceLoading = input(false);
  readonly referenceWarning = input<string | null>(null);

  readonly subjectTypeChanged = output<ReportSubjectType>();
  readonly playerSelected = output<string>();
  readonly competitionSelected = output<string>();
  readonly seasonSelected = output<string>();
  readonly matchSelected = output<string>();
  readonly sessionSelected = output<string>();
  readonly reloadReference = output<void>();
  readonly reportRequested = output<ReportQuery>();

  protected readonly tabs: readonly SubjectTabItem[] = [
    { type: 'player', id: 'report-tab-player', label: 'Dossier Jugador', icon: '👤' },
    { type: 'match', id: 'report-tab-match', label: 'Acta de Partido', icon: '⚽' },
    { type: 'agent_session', id: 'report-tab-agent', label: 'Sesión Agente IA', icon: '🤖' },
  ];
  protected readonly formats = REPORT_FORMATS;
  protected readonly getFormatLabel = getReportFormatLabel;
  protected readonly getPlayerLabel = getPlayerDisplayName;

  private readonly formEl = viewChild<ElementRef<HTMLFormElement>>('reportFormEl');
  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');

  readonly requestModel = signal<ReportTargetFormModel>({
    targetId: '',
    format: 'markdown',
  });

  readonly requestForm = form(this.requestModel, reportTargetSchema, {
    submission: {
      action: async (field) => {
        const val = field().value();
        this.reportRequested.emit({
          subjectType: this.selectedSubjectType(),
          targetId: val.targetId.trim(),
          format: val.format,
        });
      },
      onInvalid: () => focusFirstInvalidControl(this.formEl()),
    },
  });

  constructor() {
    effect(() => {
      const targetId = this.activeCatalogTargetId() ?? '';
      this.requestModel.update((current) => ({ ...current, targetId }));
    });

    effect(() => {
      const format = this.selectedFormat();
      this.requestModel.update((current) => ({ ...current, format }));
    });
  }

  selectTab(type: ReportSubjectType): void {
    this.subjectTypeChanged.emit(type);
  }

  onTabKeydown(event: KeyboardEvent, index: number): void {
    const buttons = this.tabButtons();
    if (buttons.length === 0) {
      return;
    }

    let nextIndex = -1;
    switch (event.key) {
      case 'ArrowRight':
        nextIndex = (index + 1) % buttons.length;
        break;
      case 'ArrowLeft':
        nextIndex = (index - 1 + buttons.length) % buttons.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = buttons.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const targetTab = this.tabs[nextIndex];
    const targetButton = buttons[nextIndex]?.nativeElement;
    if (targetTab && targetButton) {
      targetButton.focus();
      targetButton.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      this.subjectTypeChanged.emit(targetTab.type);
    }
  }

  getActiveTabId(): string {
    return this.tabs.find((t) => t.type === this.selectedSubjectType())?.id ?? 'report-tab-player';
  }

  onPlayerChange(event: Event): void {
    this.playerSelected.emit((event.target as HTMLSelectElement).value);
  }

  onCompetitionChange(event: Event): void {
    this.competitionSelected.emit((event.target as HTMLSelectElement).value);
  }

  onSeasonChange(event: Event): void {
    this.seasonSelected.emit((event.target as HTMLSelectElement).value);
  }

  onMatchChange(event: Event): void {
    this.matchSelected.emit((event.target as HTMLSelectElement).value);
  }

  onSessionChange(event: Event): void {
    this.sessionSelected.emit((event.target as HTMLSelectElement).value);
  }

  formatMatchLabel(match: Match): string {
    const teams = this.teamById();
    const home = teams.get(match.homeTeamId)?.name ?? match.homeTeamId.slice(0, 8);
    const away = teams.get(match.awayTeamId)?.name ?? match.awayTeamId.slice(0, 8);
    const day = match.matchday ? `J${match.matchday} · ` : '';
    return `${day}${home} vs ${away} (${match.status})`;
  }
}
