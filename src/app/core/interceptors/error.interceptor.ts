import {
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID,inject } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { catchError, throwError } from 'rxjs';

import { AuthStateService } from '../auth/auth-state.service';
import { SKIP_GLOBAL_ERROR } from '../tokens/http-context.tokens';

// export const errorInterceptor: HttpInterceptorFn = (request, next) => {
//   const toastr = inject(ToastrService);
//   const router = inject(Router);
//   const authState = inject(AuthStateService);

//   return next(request).pipe(
//     catchError((error: HttpErrorResponse) => {
//       if (error.status === 401) {
//         authState.clear();

//         if (!request.url.includes('/CurrentUser')) {
//           void router.navigate(['/login']);
//         }
//       }

//       if (
//         error.status === 403 &&
//         !request.context.get(SKIP_GLOBAL_ERROR)
//       ) {
//         void router.navigate(['/unauthorized']);
//       }

//       if (
//         error.status !== 401 &&
//         error.status !== 403 &&
//         !request.context.get(SKIP_GLOBAL_ERROR)
//       ) {
//         const message =
//           error.error?.message ??
//           'حدث خطأ غير متوقع.';

//         toastr.error(message);
//       }

//       return throwError(() => error);
//     }),
//   );
// };

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  const toastr = inject(ToastrService);
  const router = inject(Router);
  const authState = inject(AuthStateService);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      const isCurrentUserRequest =
        request.url.includes('/Authentication/CurrentUser');

      if (error.status === 401) {
  const isCurrentUserRequest =
    request.url.includes('/Authentication/CurrentUser');

  const isAdminApiRequest =
    request.url.includes('/News/admin') ||
    request.url.includes('/OurPride/admin') ||
    request.url.includes('/Gallery/admin') ||
    request.url.includes('/Media/');

  authState.clear();
  if (isBrowser) {
  void router.navigateByUrl(
    isCurrentUserRequest || !isAdminApiRequest ? '/login' : '/admin/login',
  );
  }
  return throwError(() => error);
}
      
      if (error.status === 403) {
        if (isBrowser) {
          toastr.error('ليس لديك صلاحية لتنفيذ هذه العملية.');
        }
        return throwError(() => error);
      }

      if (!request.context.get(SKIP_GLOBAL_ERROR)) {
        if (isBrowser) {
          toastr.error(
            error.error?.message ??
              'حدث خطأ غير متوقع.',
          );
        }
      }

      return throwError(() => error);
    }),
  );
};
