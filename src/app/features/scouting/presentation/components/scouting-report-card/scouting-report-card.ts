import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Player } from '@players/domain/player-model';
import { getPlayerDisplayName } from '@players/domain/player-labels.utils';
import { ScoutingReport } from '@scouting/domain/scouting-model';
import {
  clampSimilarityScore,
  formatSimilarityPercent,
} from '@scouting/domain/scouting-labels.utils';

@Component({
  selector: 'app-scouting-report-card',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './scouting-report-card.html',
  styleUrl: './scouting-report-card.scss',
})
export class ScoutingReportCard {
  readonly report = input.required<ScoutingReport>();
  readonly playerById = input.required<Map<string, Player>>();
  readonly score = input<number | null>(null);

  readonly playerName = computed(() => {
    const pid = this.report().playerId;
    if (!pid) {
      return null;
    }
    const player = this.playerById().get(pid);
    return player ? getPlayerDisplayName(player) : pid;
  });

  readonly normalizedScore = computed(() => {
    const s = this.score();
    return s !== null ? clampSimilarityScore(s) : null;
  });

  readonly scorePercentText = computed(() => {
    const s = this.score();
    return s !== null ? formatSimilarityPercent(s) : '';
  });
}
