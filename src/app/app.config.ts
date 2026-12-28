import { APP_INITIALIZER, ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient,withFetch, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideToastr } from 'ngx-toastr';

import { routes } from './app.routes';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { AuthService } from './core/auth/auth.service';
import { csrfInterceptor } from './core/interceptors/csrf.interceptor';

function initializeSession(): () => Promise<void> {
  const authService = inject(AuthService);

  return () => {
    return new Promise<void>((resolve) => {
      if (!AuthService.hasSessionHint()) { resolve(); return; }
      authService.loadCurrentUser().subscribe({
        next: () => resolve(),
        error: () => resolve(),
      });
    });
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    provideAnimations(),
    provideToastr({
      timeOut: 4000,
      positionClass: 'toast-top-left',
      preventDuplicates: true,
      closeButton: true,
    }),

    
    provideHttpClient(
      withFetch(),
      withInterceptors([
        csrfInterceptor,
        errorInterceptor,
      ])
    ),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeSession,
      multi: true,
    },
  ],
};
