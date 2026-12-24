import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccessControlService, Permission } from '@core';

@Component({
  selector: 'app-readonly-notice',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="readonly-banner" role="note">
      <span>
        🔒 Modo lectura: esta acción requiere el permiso
        <code>{{ permission() }}</code>
        @if (access.role(); as role) {
          (rol actual: <strong>{{ role }}</strong>)
        }
        .
      </span>
      @if (!access.isAuthenticated()) {
        <a routerLink="/auth/login" class="login-link">Iniciar sesión</a>
      }
    </div>
  `,
  styles: [
    `
      .readonly-banner {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.75rem 1rem;
        margin-block-end: 1.25rem;
        background: var(--ngf-surface-muted, #111a2b);
        border: 1px solid var(--ngf-border, rgba(148, 163, 184, 0.22));
        border-radius: 8px;
        color: var(--ngf-text-secondary, #cbd5e1);
        font-size: 0.9rem;
      }

      .login-link {
        color: var(--ngf-accent, #34d399);
        font-weight: 600;
        text-decoration: none;

        &:hover {
          text-decoration: underline;
        }

        &:focus-visible {
          outline: 3px solid var(--ngf-focus, #6ee7b7);
          outline-offset: 2px;
        }
      }
    `,
  ],
})
export class ReadonlyNotice {
  protected readonly access = inject(AccessControlService);
  readonly permission = input.required<Permission>();
  readonly hasAccess = computed(() => this.access.hasPermission(this.permission()));
}
