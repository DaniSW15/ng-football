import { DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ErrorMessage, PageHeader } from '@shared';
import { getPlayerDisplayName } from '@players/domain/player-labels.utils';
import { ScoutingStore } from '@scouting/presentation/state/scouting-store';

@Component({
  selector: 'app-scouting-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, PageHeader, ErrorMessage],
  templateUrl: './scouting-detail.html',
  styleUrl: './scouting-detail.scss',
})
export class ScoutingDetailPage implements OnInit {
  protected readonly store = inject(ScoutingStore);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly playerName = computed(() => {
    const pid = this.store.selectedReport()?.playerId;
    if (!pid) {
      return null;
    }
    const player = this.store.playerById().get(pid);
    return player ? getPlayerDisplayName(player) : pid;
  });

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('reportId');
      if (id) {
        this.store.loadReportDetail(id);
      }
    });
  }
}
