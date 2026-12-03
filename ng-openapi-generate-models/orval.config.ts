import { defineConfig } from 'orval';

// orval — https://orval.dev/docs/guides/angular
export default defineConfig({
  ecommerce: {
    input: { target: './asserts/OpenAPI.json' },
    output: {
      mode: 'split', //                      endpoints in api.ts, models in model/
      target: 'src/app/api/orval/api.ts',
      schemas: 'src/app/api/orval/model',
      client: 'angular',
      override: {
        angular: {
          // GET operations: generate httpResource() helpers AND service
          // methods; POST/PUT/... always stay HttpClient service methods.
          retrievalClient: 'both',
          // Base URL injected through Angular DI (ECOMMERCE_BASE_URL token +
          // provideEcommerceBaseUrl()), defaulting to servers[0] of the spec.
          baseUrl: { apiId: 'ecommerce' },
          // Only the `Observable<Body>` signature: lighter and easier to mock.
          observeOverloads: false,
        },
      },
    },
  },
});
