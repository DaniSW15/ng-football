import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { extractApiErrorDetail, formatHttpStatusMessage } from '../http/api-error.utils';

/**
 * Interceptor: manejo global de errores HTTP.
 * Transforma errores del servidor FastAPI en mensajes legibles para el usuario.
 */
export const errorHandlerInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => (error instanceof Error ? error : new Error('Error inesperado.')));
      }

      const apiDetail = extractApiErrorDetail(error.error);
      const message = formatHttpStatusMessage(error.status, apiDetail, error.error?.message);

      console.error(`[HTTP ${error.status}] ${req.method} ${req.url}`, error);

      return throwError(() => new Error(message));
    }),
  );
};
