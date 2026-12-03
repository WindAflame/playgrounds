import { defineConfig } from '@hey-api/openapi-ts';

// @hey-api/openapi-ts — https://heyapi.dev/openapi-ts/clients/angular
export default defineConfig({
  input: './asserts/OpenAPI.json', // the leading ./ matters: without it, hey-api reads it as a registry shorthand (org/project)
  output: './src/app/api/hey-api',
  plugins: [
    '@hey-api/typescript', //    models + request/response types (types.gen.ts)
    '@hey-api/sdk', //           one function per operation (sdk.gen.ts)
    '@hey-api/client-angular', // runtime client built on Angular's HttpClient
    {
      name: '@angular/common', // Angular wrappers around the SDK
      httpRequests: true, //      HttpRequest factories
      httpResources: true, //     httpResource() helpers for signals
    },
  ],
});
