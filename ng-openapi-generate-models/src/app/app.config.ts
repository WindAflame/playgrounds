import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { API_URL } from './api-url';
import { mockApiInterceptor } from './mock-api.interceptor';

// Each generator ships its own way to set the API base URL.
import { provideApiConfiguration } from './api/ng-openapi-gen/api-configuration';
import { provideApi } from './api/openapi-generator';
import { provideEcommerceBaseUrl } from './api/orval/api.base-url';
import { client as heyApiClient } from './api/hey-api/client.gen';
import { provideHeyApiClient } from './api/hey-api/client/client.gen';
// openapi-typescript generates types only: nothing to provide, the URL is
// used directly by the calls (see openapi-typescript.page.ts).

heyApiClient.setConfig({ baseUrl: API_URL });

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    // All generated clients use Angular's HttpClient, so interceptors
    // (auth token, errors, this mock...) apply to all of them the same way.
    provideHttpClient(withInterceptors([mockApiInterceptor])),

    provideApiConfiguration(API_URL), // ng-openapi-gen
    provideApi(API_URL), //              openapi-generator (typescript-angular)
    provideEcommerceBaseUrl(API_URL), // orval
    // hey-api: the client is a module-level singleton (client.gen.ts) whose
    // default baseUrl comes from the spec; provideHeyApiClient() hands it
    // Angular's HttpClient at startup so interceptors apply.
    provideHeyApiClient(heyApiClient),
  ],
};
