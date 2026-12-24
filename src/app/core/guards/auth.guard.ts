import {
  CanActivateFn,
  Router,
} from '@angular/router';
import { inject } from '@angular/core';

import { AuthStateService } from '../auth/auth-state.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthStateService);
  const router = inject(Router);

  if (!auth.initialized()) {
    return router.createUrlTree(['/login'], {
      queryParams: {
        returnUrl: state.url,
      },
    });
  }

  return auth.isAuthenticated()
    ? true
    : router.createUrlTree(['/login'], {
        queryParams: {
          returnUrl: state.url,
        },
      });
};