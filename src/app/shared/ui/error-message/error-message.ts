import { Component, input } from '@angular/core';

@Component({
  selector: 'app-error-message',
  standalone: true,
  template: `
    <div class="error-box" role="alert">
      <span class="icon">⚠️</span>
      <p>{{ message() }}</p>
    </div>
  `,
  styles: [
    `
      .error-box {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.75rem 1rem;
        background: var(--ngf-danger-bg, rgba(127, 29, 29, 0.35));
        border: 1px solid var(--ngf-danger-border, rgba(248, 113, 113, 0.48));
        border-radius: 8px;
        color: var(--ngf-danger, #fca5a5);
        margin: 0.5rem 0 1rem;
      }
      .icon {
        font-size: 1.15rem;
      }
      p {
        margin: 0;
      }
    `,
  ],
})
export class ErrorMessage {
  readonly message = input.required<string>();
}
