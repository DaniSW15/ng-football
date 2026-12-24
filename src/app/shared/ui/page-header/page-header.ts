import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  template: `
    <header class="page-header">
      <div class="title-block">
        <h1>{{ title() }}</h1>
        @if (subtitle(); as sub) {
          <p class="subtitle">{{ sub }}</p>
        }
      </div>
      <div class="header-extra">
        <ng-content />
      </div>
    </header>
  `,
  styles: [
    `
      .page-header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: flex-end;
        gap: 0.75rem 1.25rem;
        margin-block-end: 1.5rem;
        border-block-end: 1px solid var(--ngf-border, rgba(148, 163, 184, 0.22));
        padding-block-end: 0.9rem;
      }
      .title-block {
        min-width: 0;
        flex: 1 1 260px;
      }
      h1 {
        margin: 0;
        font-size: clamp(1.35rem, 1.15rem + 1vw, 1.75rem);
        line-height: 1.25;
        color: var(--ngf-text, #f8fafc);
      }
      .subtitle {
        margin: 0.25rem 0 0;
        color: var(--ngf-text-muted, #94a3b8);
        font-size: 0.92rem;
        line-height: 1.4;
      }
      .header-extra {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
      }
      .header-extra:empty {
        display: none;
      }
    `,
  ],
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
}
