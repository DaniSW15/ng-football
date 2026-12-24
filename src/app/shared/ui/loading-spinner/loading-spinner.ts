import { Component, inject } from '@angular/core';
import { LoadingService } from '@core/services/loading';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  template: `
    @if (loading.isLoading()) {
      <div class="overlay">
        <div class="spinner"></div>
      </div>
    }
  `,
  styles: [
    `
      .overlay {
        position: fixed;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(6, 10, 18, 0.65);
        backdrop-filter: blur(2px);
        z-index: 9999;
      }
      .spinner {
        width: 48px;
        height: 48px;
        border: 4px solid rgba(148, 163, 184, 0.25);
        border-top-color: #10b981;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class LoadingSpinner {
  protected readonly loading = inject(LoadingService);
}
