import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';

/**
 * Put this on a request to stop the red error message for that one request.
 * Example: new HttpContext().set(SKIP_ERROR_TOAST, true)
 */
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

/**
 * Runs for every HTTP call. If the call fails, it shows a friendly
 * message to the user and passes the error on to the component.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notification = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (!req.context.get(SKIP_ERROR_TOAST)) {
        notification.error(getErrorMessage(error.status));
      }
      return throwError(() => error);
    }),
  );
};

function getErrorMessage(status: number): string {
  if (status === 0) return 'Cannot reach the server. Check your internet or CORS settings.';
  if (status === 400) return 'Invalid data. Please check the form.';
  if (status === 404) return 'Employee not found.';
  if (status >= 500) return 'Server error. Please try again later.';
  return 'Something went wrong.';
}
