import createClient from 'openapi-fetch';
import type { paths } from '../../types/api.generated';

const API_BASE_URL =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    import.meta.env.VITE_API_URL) ||
  'http://localhost:8080/api';

/**
 * Type-safe API client generated from OpenAPI schema.
 */
export const apiClient = createClient<paths>({
  baseUrl: API_BASE_URL,
});

export default apiClient;
