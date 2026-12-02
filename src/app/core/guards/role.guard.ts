import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthStateService } from '../auth/auth-state.service';
export const roleGuard: CanActivateFn = route => {
  const roles = route.data['roles'] as string[] | undefined; const auth = inject(AuthStateService);
  return !roles?.length || roles.some(role => auth.roles().includes(role)) ? true : inject(Router).createUrlTree(['/']);
};
