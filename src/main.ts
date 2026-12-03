import { registerLocaleData } from '@angular/common';
import ar from '@angular/common/locales/ar';
import { bootstrapApplication } from '@angular/platform-browser';

import { appConfig } from './app/app.config';
import { App } from './app/app';

registerLocaleData(ar);

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
