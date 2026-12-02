
// import {
//   APP_INITIALIZER,
//   ApplicationConfig,
//   inject,
//   provideBrowserGlobalErrorListeners,
// } from '@angular/core';
// import { provideRouter, withInMemoryScrolling } from '@angular/router';
// import { provideHttpClient, withInterceptors } from '@angular/common/http';
// import { provideAnimations } from '@angular/platform-browser/animations';
// import { provideToastr } from 'ngx-toastr';

// import { routes } from './app.routes';
// import { credentialsInterceptor } from './core/interceptors/credentials.interceptor';
// import { errorInterceptor } from './core/interceptors/error.interceptor';
// import { AuthService } from './core/auth/auth.service';

// function initializeSession(): () => Promise<void> {
//   const authService = inject(AuthService);

//   return () =>
//     new Promise<void>((resolve) => {
//       authService.loadCurrentUser().subscribe({
//         next: () => resolve(),
//         error: () => resolve(),
//       });
//     });
// }

// export const appConfig: ApplicationConfig = {
//   providers: [
//     provideBrowserGlobalErrorListeners(),

//     provideRouter(
//       routes,
//       withInMemoryScrolling({
//         scrollPositionRestoration: 'top',
//       }),
//     ),

//     provideAnimations(),

//     provideToastr({
//       timeOut: 4000,
//       positionClass: 'toast-top-left',
//       preventDuplicates: true,
//       closeButton: true,
//     }),

//     provideHttpClient(
//       withInterceptors([
//         credentialsInterceptor,
//         errorInterceptor,
//       ]),
//     ),

//     {
//       provide: APP_INITIALIZER,
//       useFactory: initializeSession,
//       multi: true,
//     },
//   ],
// };
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideToastr } from 'ngx-toastr';

import { routes } from './app.routes';
import { credentialsInterceptor } from './core/interceptors/credentials.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
      }),
    ),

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
        errorInterceptor,
      ]),
    ),
  ],
};