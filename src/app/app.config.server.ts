// import { APP_INITIALIZER, ApplicationConfig, mergeApplicationConfig } from '@angular/core';
// import { provideServerRendering, withRoutes } from '@angular/ssr';
// import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
// import { appConfig } from './app.config';
// import { serverRoutes } from './app.routes.server';
// import { apiUrlInterceptor } from './api-url.interceptor';
// import { csrfInterceptor } from './core/interceptors/csrf.interceptor';
// import { errorInterceptor } from './core/interceptors/error.interceptor';

// // نعيد تعريف HttpClient هنا بدل الدمج، عشان الـinterceptors تتضاف مرة واحدة بس
// const serverConfig: ApplicationConfig = {
//   providers: [
//     provideServerRendering(withRoutes(serverRoutes)),
//     provideHttpClient(
//       withFetch(),
//       withInterceptors([
//         apiUrlInterceptor,
//         csrfInterceptor,
//         errorInterceptor,
//       ])
//     ),
//   ],
// };

// export const config = mergeApplicationConfig(
//   { ...appConfig, providers: appConfig.providers.filter(p => !isSessionInitializer(p)) },
//   serverConfig
// );

// function isSessionInitializer(p: unknown): boolean {
//   return typeof p === 'object' && p !== null && 'provide' in p && (p as any).provide === APP_INITIALIZER;
// }
import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { ToastrService } from 'ngx-toastr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { apiUrlInterceptor } from './api-url.interceptor';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

const noOpToastr = {
  success: () => undefined,
  error: () => undefined,
  warning: () => undefined,
  info: () => undefined,
  show: () => undefined,
  clear: () => undefined,
  remove: () => undefined,
} as unknown as ToastrService;

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    provideHttpClient(withInterceptors([apiUrlInterceptor])),
    // اختياري: يمنع أي محاولة لاستخدام ToastrService فعليًا أثناء SSR
    { provide: ToastrService, useValue: noOpToastr },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
