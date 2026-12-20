import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LoadingService } from '@core/services/loading.service';

/** Thin Bootstrap progress bar at the top of the page while any API call is running. */
@Component({
  selector: 'app-loader',
  template: `
    @if (loading.isLoading()) {
      <div
        class="progress position-fixed top-0 start-0 w-100 rounded-0"
        style="height: 4px; z-index: 1080"
      >
        <div class="progress-bar progress-bar-striped progress-bar-animated bg-warning w-100"></div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Loader {
  protected readonly loading = inject(LoadingService);
}
