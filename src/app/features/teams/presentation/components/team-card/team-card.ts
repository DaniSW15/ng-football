import { Component, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { RenameTeamPayload, Team } from '@teams/domain/team.model';
import { renameTeamSchema } from '@teams/presentation/schemas/team.schema';

@Component({
  selector: 'app-team-card',
  standalone: true,
  imports: [DatePipe, FormField, FormRoot],
  template: `
    <article class="team-card">
      @if (editing()) {
        <form #renameFormEl [formRoot]="renameForm" class="rename-form" novalidate>
          <div class="field">
            <label [for]="'rename-team-' + team().id">
              Nuevo nombre <span aria-hidden="true">*</span>
            </label>
            <span [id]="'rename-hint-' + team().id" class="hint"> Entre 1 y 100 caracteres </span>
            @let renameInvalid = renameForm.name().invalid() && renameForm.name().touched();
            <input
              [id]="'rename-team-' + team().id"
              type="text"
              [formField]="renameForm.name"
              [attr.aria-invalid]="renameInvalid ? 'true' : 'false'"
              [attr.aria-describedby]="
                renameInvalid
                  ? 'rename-hint-' + team().id + ' rename-error-' + team().id
                  : 'rename-hint-' + team().id
              "
            />
            @if (renameInvalid) {
              <span [id]="'rename-error-' + team().id" class="error-hint">
                <span role="img" aria-label="Error">❌</span>
                {{ renameForm.name().errors()[0]?.message ?? 'Nombre inválido.' }}
              </span>
            }
          </div>
          <div class="action-row">
            <button type="submit" class="btn-save" [disabled]="renameForm().submitting()">
              {{ renameForm().submitting() ? 'Guardando...' : 'Guardar' }}
            </button>
            <button
              type="button"
              class="btn-cancel"
              [disabled]="renameForm().submitting()"
              (click)="cancelEdit()"
            >
              Cancelar
            </button>
          </div>
        </form>
      } @else {
        <div class="card-header">
          <h3>{{ team().name }}</h3>
        </div>
        <p class="meta">🕒 Creado: {{ team().createdAt | date: 'short' }}</p>

        <div class="action-row">
          <button type="button" class="btn-rename" (click)="startEdit()">✏️ Renombrar</button>

          @if (confirmingDelete()) {
            <button
              type="button"
              class="btn-confirm-delete"
              [disabled]="deleting()"
              (click)="confirmDelete()"
            >
              {{ deleting() ? 'Eliminando...' : 'Confirmar eliminación' }}
            </button>
            <button
              type="button"
              class="btn-cancel"
              [disabled]="deleting()"
              (click)="cancelDelete()"
            >
              Cancelar
            </button>
          } @else {
            <button
              type="button"
              class="btn-delete"
              [disabled]="deleting()"
              (click)="startDelete()"
            >
              🗑️ Eliminar
            </button>
          }
        </div>
      }

      <footer class="card-footer">
        <small>ID: {{ team().id.slice(0, 8) }}...</small>
      </footer>
    </article>
  `,
  styles: [
    `
      .team-card {
        border: 1px solid var(--ngf-border, rgba(148, 163, 184, 0.22));
        border-radius: 14px;
        padding: 1.1rem;
        background: var(--ngf-surface, #0b1220);
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        box-shadow: var(--ngf-shadow, 0 12px 32px rgba(2, 6, 23, 0.55));
        transition:
          border-color 0.2s,
          transform 0.2s;
      }
      .team-card:hover {
        border-color: rgba(52, 211, 153, 0.42);
        transform: translateY(-2px);
      }
      .card-header h3 {
        margin: 0;
        color: var(--ngf-text, #f8fafc);
        font-size: 1.12rem;
      }
      .meta {
        margin: 0;
        color: var(--ngf-text-muted, #94a3b8);
        font-size: 0.84rem;
      }
      .rename-form,
      .field {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      label {
        font-weight: 600;
        font-size: 0.86rem;
        color: var(--ngf-text-secondary, #cbd5e1);
      }
      .hint {
        color: var(--ngf-text-muted, #94a3b8);
        font-size: 0.78rem;
      }
      input {
        font: inherit;
        font-size: max(1rem, 1em);
        min-height: 44px;
        padding: 0.5rem 0.7rem;
        border: 1px solid var(--ngf-border-strong, rgba(148, 163, 184, 0.34));
        border-radius: 9px;
        box-sizing: border-box;
        background: var(--ngf-surface-muted, #111a2b);
        color: var(--ngf-text, #f8fafc);
      }
      input:focus-visible,
      button:focus-visible {
        outline: 2px solid var(--ngf-focus, #6ee7b7);
        outline-offset: 2px;
      }
      input:focus-visible {
        border-color: var(--ngf-accent, #34d399);
      }
      input:is(:user-invalid, [aria-invalid='true']) {
        border-color: var(--ngf-danger-border, rgba(248, 113, 113, 0.5));
        background-color: var(--ngf-danger-bg, rgba(127, 29, 29, 0.35));
      }
      .error-hint {
        color: var(--ngf-danger, #fca5a5);
        font-size: 0.82rem;
        display: flex;
        align-items: center;
        gap: 0.25rem;
      }
      .action-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }
      button {
        font: inherit;
        font-size: 0.85rem;
        min-height: 40px;
        padding: 0.38rem 0.82rem;
        border: 1px solid transparent;
        border-radius: 9px;
        font-weight: 600;
        cursor: pointer;
      }
      button:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .btn-rename,
      .btn-cancel {
        background: var(--ngf-surface-muted, #111a2b);
        border-color: var(--ngf-border-strong, rgba(148, 163, 184, 0.34));
        color: var(--ngf-text, #f8fafc);
      }
      .btn-save {
        background: var(--ngf-primary, #047857);
        color: #ffffff;
      }
      .btn-save:hover:not(:disabled) {
        background: var(--ngf-primary-dark, #059669);
      }
      .btn-delete {
        background: var(--ngf-danger-bg, rgba(127, 29, 29, 0.4));
        border-color: var(--ngf-danger-border, rgba(248, 113, 113, 0.45));
        color: var(--ngf-danger, #fca5a5);
      }
      .btn-confirm-delete {
        background: #dc2626;
        color: #ffffff;
      }
      .card-footer {
        margin-top: auto;
        padding-top: 0.55rem;
        border-top: 1px solid var(--ngf-border, rgba(148, 163, 184, 0.16));
        color: var(--ngf-text-muted, #94a3b8);
        font-size: 0.75rem;
      }
    `,
  ],
})
export class TeamCard {
  readonly team = input.required<Team>();
  readonly deleting = input(false);
  readonly submitRename = input<
    | ((
        id: string,
        payload: RenameTeamPayload,
      ) => Promise<{ kind: string; message: string } | void>)
    | null
  >(null);
  readonly delete = output<string>();

  private readonly renameFormElement = viewChild<ElementRef<HTMLFormElement>>('renameFormEl');

  readonly editing = signal(false);
  readonly confirmingDelete = signal(false);
  readonly renameModel = signal<RenameTeamPayload>({ name: '' });

  readonly renameForm = form(this.renameModel, renameTeamSchema, {
    submission: {
      action: async (field) => {
        const payload: RenameTeamPayload = {
          name: field().value().name.trim(),
        };
        const handler = this.submitRename();
        if (handler) {
          const error = await handler(this.team().id, payload);
          if (!error) {
            this.editing.set(false);
          }
          return error;
        }
        this.editing.set(false);
        return undefined;
      },
      onInvalid: () => {
        queueMicrotask(() => {
          const firstInvalid =
            this.renameFormElement()?.nativeElement.querySelector<HTMLElement>(
              '[aria-invalid="true"]',
            );
          firstInvalid?.focus();
        });
      },
    },
  });

  startEdit(): void {
    this.confirmingDelete.set(false);
    this.renameModel.set({ name: this.team().name });
    this.editing.set(true);
  }

  cancelEdit(): void {
    this.editing.set(false);
  }

  startDelete(): void {
    this.confirmingDelete.set(true);
  }

  cancelDelete(): void {
    this.confirmingDelete.set(false);
  }

  confirmDelete(): void {
    this.confirmingDelete.set(false);
    this.delete.emit(this.team().id);
  }
}
