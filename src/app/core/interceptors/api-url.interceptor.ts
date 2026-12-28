import { HttpInterceptorFn } from '@angular/common/http';

export const apiUrlInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.url.startsWith('/api')
    ? req.clone({ url: 'https://alshrouq-api.runasp.net' + req.url })
    : req);