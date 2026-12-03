/**
 * Base URL of the API, taken from `servers[0]` in asserts/OpenAPI.json.
 *
 * The domain doesn't exist: every call to it is answered by
 * `mockApiInterceptor` (see mock-api.interceptor.ts), so the demo runs
 * without a backend. Point it to a real API and remove the interceptor in
 * app.config.ts to use a real backend instead.
 */
export const API_URL = 'https://api.demo-ecommerce.com/v1';
