
import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, Observable, of, switchMap, throwError } from 'rxjs';
import { clearCsrfToken, setCsrfToken } from './csrf-token.store';

const CSRF_ENDPOINT = '/api/Authentication/csrf-token';
const LOGIN_ENDPOINT = '/api/Authentication/login';

function isInvalidCsrf(error: any): boolean {
  if (error?.status !== 400) return false;
  const message = typeof error.error === 'string'
    ? error.error
    : JSON.stringify(error.error ?? error.message ?? '');
  return message.toLowerCase().includes('invalid csrf token');
}

function fetchToken(http: HttpClient): Observable<string | null> {
  return http.get<{ token: string }>(CSRF_ENDPOINT).pipe(
    switchMap(({ token }) => {
      setCsrfToken(token);
      return of(token);
    }),
    catchError((error) => {
      if (error?.status === 404 || error?.status === 500) return of(null);
      return of(null);
    }),
  );
}

export const csrfInterceptor: HttpInterceptorFn = (request, next) => {
  const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method);
  if (!isMutation || !request.url.includes('/api/') ||
      request.url.includes(CSRF_ENDPOINT) || request.url.includes(LOGIN_ENDPOINT)) {
    return next(request);
  }

  const http = inject(HttpClient);
  const send = (token: string | null) =>
    next(token ? request.clone({ setHeaders: { 'X-XSRF-TOKEN': token } }) : request);

  const token$ = fetchToken(http);
  return token$.pipe(
    switchMap((token) => send(token).pipe(
      catchError((error) => {
        if (!isInvalidCsrf(error)) return throwError(() => error);
        clearCsrfToken();
        return fetchToken(http).pipe(switchMap((freshToken) => send(freshToken)));
      }),
    )),
  );
};
