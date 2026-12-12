import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '@core/services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 429) {
        const retryAfter = err.headers.get('Retry-After') || '60';
        toast.warning(`Too many requests. Please retry after ${retryAfter} seconds.`);
      } else if (err.status === 503) {
        toast.error('School service is temporarily under maintenance. Please try again shortly.');
      } else if (err.status === 403) {
        toast.error('You do not have permission to perform this action.');
      } else if (err.status >= 500) {
        toast.error(err.error?.message || 'An unexpected server error occurred.');
      }
      return throwError(() => err);
    })
  );
};
