import { Component, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { CreateTeamPayload } from '@teams/domain/team.model';
import { teamSchema } from '@teams/presentation/schemas/team.schema';

@Component({
  selector: 'app-team-form',
  standalone: true,
  imports: [FormField, FormRoot],
  templateUrl: './team-form.html',
  styles: [
    `
      .form-card {
        background: var(--ngf-surface, #0b1220);
        border: 1px solid var(--ngf-border, rgba(148, 163, 184, 0.22));
        border-radius: 14px;
        padding: 1.25rem;
        margin-block-end: 1.5rem;
        max-width: 460px;
        box-shadow: var(--ngf-shadow, 0 12px 32px rgba(2, 6, 23, 0.55));
      }
      h2 {
        margin: 0 0 1rem;
        font-size: 1.12rem;
        color: var(--ngf-text, #f8fafc);
      }
      form {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }
      .field {
        display: flex;
        flex-direction: column;
        gap: 0.28rem;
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
        min-height: 46px;
        padding: 0.58rem 0.75rem;
        border: 1px solid var(--ngf-border-strong, rgba(148, 163, 184, 0.34));
        border-radius: 9px;
        box-sizing: border-box;
        background: var(--ngf-surface-muted, #111a2b);
        color: var(--ngf-text, #f8fafc);
      }
      input:focus-visible {
        outline: 2px solid var(--ngf-focus, #6ee7b7);
        outline-offset: 2px;
        border-color: var(--ngf-accent, #34d399);
      }
      input:is(:user-invalid, [aria-invalid='true']) {
        border-color: var(--ngf-danger-border, rgba(248, 113, 113, 0.5));
        background-color: var(--ngf-danger-bg, rgba(127, 29, 29, 0.35));
      }
      .error-hint {
        color: var(--ngf-danger, #fca5a5);
        font-size: 0.84rem;
        display: flex;
        align-items: center;
        gap: 0.3rem;
      }
      button[type='submit'] {
        font: inherit;
        font-size: 0.92rem;
        min-height: 44px;
        padding: 0.58rem 1.2rem;
        background: var(--ngf-primary, #047857);
        color: #ffffff;
        border: none;
        border-radius: 9px;
        font-weight: 700;
        cursor: pointer;
        align-self: flex-start;
      }
      button[type='submit']:hover:not(:disabled) {
        background: var(--ngf-primary-dark, #059669);
      }
      button[type='submit']:focus-visible {
        outline: 2px solid var(--ngf-focus, #6ee7b7);
        outline-offset: 2px;
      }
      button[type='submit']:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    `,
  ],
})
export class TeamForm {
  readonly submitTeam = input<
    ((payload: CreateTeamPayload) => Promise<{ kind: string; message: string } | void>) | null
  >(null);
  readonly teamCreated = output<CreateTeamPayload>();

  private readonly formElement = viewChild<ElementRef<HTMLFormElement>>('formEl');

  readonly teamModel = signal<CreateTeamPayload>({
    name: '',
  });

  readonly teamForm = form(this.teamModel, teamSchema, {
    submission: {
      action: async (field) => {
        const payload: CreateTeamPayload = {
          name: field().value().name.trim(),
        };

        const handler = this.submitTeam();
        if (handler) {
          const error = await handler(payload);
          if (!error) {
            this.teamModel.set({ name: '' });
            field().reset();
          }
          return error;
        }

        this.teamCreated.emit(payload);
        this.teamModel.set({ name: '' });
        field().reset();
        return undefined;
      },
      onInvalid: () => {
        queueMicrotask(() => {
          const firstInvalid =
            this.formElement()?.nativeElement.querySelector<HTMLElement>('[aria-invalid="true"]');
          firstInvalid?.focus();
        });
      },
    },
  });
}
