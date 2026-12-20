import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { errorInterceptor } from '@core/interceptors/error.interceptor';
import { loadingInterceptor } from '@core/interceptors/loading.interceptor';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    // withComponentInputBinding: URL params like :id arrive as component inputs.
    provideRouter(routes, withComponentInputBinding()),

    // HttpClient + interceptors (they run for every API call, in this order).
    provideHttpClient(withFetch(), withInterceptors([loadingInterceptor, errorInterceptor])),
  ],
};
