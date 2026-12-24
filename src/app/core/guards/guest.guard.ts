import {
  CanActivateFn,
  Router,
} from '@angular/router';
import { inject } from '@angular/core';

import { AuthStateService } from '../auth/auth-state.service';

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthStateService);
  const router = inject(Router);

  if (!auth.initialized()) {
    return true;
  }

  return auth.isAuthenticated()
    ? router.createUrlTree(['/'])
    : true;
};