import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationService, ToastType } from '@core/services/notification.service';

/** Shows the messages from NotificationService as Bootstrap alerts in the bottom-right corner. */
@Component({
  selector: 'app-toast-container',
  template: `
    <div class="position-fixed bottom-0 end-0 p-3" style="z-index: 1080; width: 340px">
      @for (toast of notify.toasts(); track toast.id) {
        <div
          class="alert shadow-sm d-flex justify-content-between align-items-center"
          [class]="alertClass(toast.type)"
        >
          <span>{{ toast.message }}</span>
          <button
            type="button"
            class="btn-close"
            aria-label="Close"
            (click)="notify.dismiss(toast.id)"
          ></button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainer {
  protected readonly notify = inject(NotificationService);

  /** Our type names -> Bootstrap alert classes ("error" is called "danger" in Bootstrap). */
  alertClass(type: ToastType): string {
    const classes = {
      success: 'alert-success',
      error: 'alert-danger',
      info: 'alert-info',
      warning: 'alert-warning',
    };
    return classes[type];
  }
}
