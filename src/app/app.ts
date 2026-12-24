import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { AccessControlService } from '@core';
import { LoadingSpinner } from '@shared';
import { AuthStore } from '@auth/presentation/state/auth-store';
import { SiteHeader } from './layout/site-header/site-header';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LoadingSpinner, SiteHeader],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly router = inject(Router);
  protected readonly authStore = inject(AuthStore);
  protected readonly accessControl = inject(AccessControlService);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((ev): ev is NavigationEnd => ev instanceof NavigationEnd),
      map((ev) => ev.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  readonly isAuthShowcaseRoute = computed(() => {
    const url = this.currentUrl();
    return url.startsWith('/auth/login') || url.startsWith('/auth/register');
  });
}
