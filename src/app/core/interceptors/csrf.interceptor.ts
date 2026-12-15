
import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { switchMap } from 'rxjs';

export const csrfInterceptor: HttpInterceptorFn = (request, next) => {
  const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method);
  if (!isMutation || !request.url.includes('/api/') || request.url.includes('/csrf-token')) {
    return next(request);
  }

  const http = inject(HttpClient);

  return http
    .get<{ token: string }>('/api/Authentication/csrf-token', { withCredentials: true })
    .pipe(
      switchMap((res) =>
        next(request.clone({ setHeaders: { 'X-XSRF-TOKEN': res.token } })),
      ),
    );
};