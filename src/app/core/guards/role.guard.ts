// import { CanActivateFn, Router } from '@angular/router';
// import { inject } from '@angular/core';
// import { ToastrService } from 'ngx-toastr';
// import { AuthStateService } from '../auth/auth-state.service';
// export const roleGuard: CanActivateFn = (route) => {
//   const roles = route.data['roles'] as string[] | undefined;
//   const auth = inject(AuthStateService);
//   if (!auth.initialized() || !auth.isAuthenticated())
//     return inject(Router).createUrlTree(['/login']);
//   if (!roles?.length || roles.some((role) => auth.roles().includes(role))) return true;
//   const message = route.data['deniedMessage'] as string | undefined;
//   if (message) inject(ToastrService).error(message);
//   return inject(Router).createUrlTree(['/']);
// };
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthStateService } from '../auth/auth-state.service';

export const roleGuard: CanActivateFn = route => {
  const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  const roles = route.data['roles'] as string[] | undefined;
  const auth = inject(AuthStateService);
  const router = inject(Router);
  const toastr = isBrowser ? inject(ToastrService) : null;

  if (!auth.initialized() || !auth.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  if (!roles?.length || roles.some(role => auth.roles().includes(role))) {
    return true;
  }

  const message = route.data['deniedMessage'] as string | undefined;
  if (message && toastr) {
    toastr.error(message);
  }

  return router.createUrlTree(['/']);
};
