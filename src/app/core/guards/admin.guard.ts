import {
  CanActivateFn,
  Router,
} from '@angular/router';
import { inject } from '@angular/core';

import { AuthStateService } from '../auth/auth-state.service';

export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthStateService);
  const router = inject(Router);

  if (!auth.initialized()) {
    return router.createUrlTree(['/admin/login'], {
      queryParams: {
        returnUrl: state.url,
      },
    });
  }

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/admin/login'], {
      queryParams: {
        returnUrl: state.url,
      },
    });
  }

  return auth.isSuperAdmin()
    ? true
    : router.createUrlTree(['/']);
};
