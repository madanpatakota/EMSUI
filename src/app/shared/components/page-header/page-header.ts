import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Title at the top of each page. Buttons placed inside it show on the right:
 *   <app-page-header title="Employees"><a class="btn btn-primary">Add</a></app-page-header>
 */
@Component({
  selector: 'app-page-header',
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h1 class="h3 mb-0">{{ title() }}</h1>
        @if (subtitle()) {
          <p class="text-muted mb-0">{{ subtitle() }}</p>
        }
      </div>
      <div class="d-flex gap-2">
        <ng-content />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
}
