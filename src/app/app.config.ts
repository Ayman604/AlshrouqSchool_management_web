import { APP_INITIALIZER, ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors, withXsrfConfiguration } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideToastr } from 'ngx-toastr';

import { routes } from './app.routes';
import { credentialsInterceptor } from './core/interceptors/credentials.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { AuthService } from './core/auth/auth.service';
import { csrfInterceptor } from './core/interceptors/csrf.interceptor';

function initializeSession(): () => Promise<void> {
  const authService = inject(AuthService);

  return () => {
    // 1. بنجيب الـ CSRF Token الأول عشان الكوكي تتحفظ في المتصفح
    // (لازم نعمل ده قبل أي حاجة، حتى لو المستخدم مش مسجل دخول)
    return new Promise<void>((resolve) => {
      authService.getCsrfToken().subscribe({
        next: () => {
          // 2. بعد ما جبنا التوكن، نشوف لو المستخدم كان مسجل دخول نكمل
          if (!AuthService.hasSessionHint()) {
            resolve();
            return;
          }

          authService.loadCurrentUser().subscribe({
            next: () => resolve(),
            error: () => resolve(),
          });
        },
        error: () => resolve(), // لو فشل جلب التوكن، نكمل عادي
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
      withInterceptors([
        credentialsInterceptor,
        csrfInterceptor,
        errorInterceptor,
      ]),
      withXsrfConfiguration({
        cookieName: 'XSRF-TOKEN',
        headerName: 'X-XSRF-TOKEN'
      })
    ),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeSession,
      multi: true,
    },
  ],
};