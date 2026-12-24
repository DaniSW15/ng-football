import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenavModule } from '@angular/material/sidenav';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { map } from 'rxjs';
import { Permission } from '@core';
import { User } from '@auth/domain/auth.model';

export type NavIconKind =
  | 'teams'
  | 'competitions'
  | 'seasons'
  | 'players'
  | 'rosters'
  | 'matches'
  | 'stats'
  | 'agents'
  | 'scouting'
  | 'reports'
  | 'ingestion';

export interface NavLinkItem {
  readonly label: string;
  readonly path: string;
  readonly icon: NavIconKind;
  readonly permission?: Permission;
}

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatSidenavModule, MatButtonModule],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  private readonly breakpointObserver = inject(BreakpointObserver);

  readonly user = input<User | null>(null);
  readonly isAuthenticated = input(false);
  readonly permissions = input<ReadonlySet<Permission>>(new Set());

  readonly logoutRequested = output<void>();

  readonly isMobile = toSignal(
    this.breakpointObserver.observe('(max-width: 960px)').pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  readonly mobileDrawerOpen = signal(false);

  readonly sportsLinks: readonly NavLinkItem[] = [
    { label: 'Equipos', path: '/teams', icon: 'teams' },
    { label: 'Competiciones', path: '/competitions', icon: 'competitions' },
    { label: 'Temporadas', path: '/seasons', icon: 'seasons' },
    { label: 'Jugadores', path: '/players', icon: 'players' },
    { label: 'Plantillas', path: '/rosters', icon: 'rosters' },
    { label: 'Partidos Live', path: '/matches', icon: 'matches' },
    { label: 'Estadísticas', path: '/statistics', icon: 'stats' },
  ];

  private readonly intelligenceLinksConfig: readonly NavLinkItem[] = [
    { label: 'Agentes IA', path: '/agents', icon: 'agents', permission: 'agents:read' },
    {
      label: 'Scouting RAG',
      path: '/scouting',
      icon: 'scouting',
      permission: 'analytics:read',
    },
    { label: 'Reportes', path: '/reports', icon: 'reports', permission: 'reports:read' },
    { label: 'Ingesta', path: '/ingestion', icon: 'ingestion', permission: 'ingestion:run' },
  ];

  readonly visibleIntelligenceLinks = computed(() => {
    const perms = this.permissions();
    return this.intelligenceLinksConfig.filter(
      (item) => !item.permission || perms.has(item.permission),
    );
  });

  readonly userInitials = computed(() => {
    const name = this.user()?.fullName?.trim();
    if (!name) {
      return 'U';
    }
    const parts = name.split(/\s+/);
    return (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '').toUpperCase();
  });

  toggleMobileDrawer(): void {
    this.mobileDrawerOpen.update((open) => !open);
  }

  closeMobileDrawer(): void {
    this.mobileDrawerOpen.set(false);
  }
}
