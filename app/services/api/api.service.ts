import { FetchHttpClient } from './../http/fetch-http-client/fetch-http-client.service';
import type {
  HttpClient,
  RequestConfig,
} from './../http/http-client/http-client.interface';

/**
 * High-level API service that provides a clean interface for the application.
 * Uses a decoupled HttpClient (currently Fetch, but easily swappable).
 */

const API_BASE_URL =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    import.meta.env.VITE_API_URL) ||
  'http://localhost:8080/api';

class ApiService {
  private httpClient: HttpClient;

  constructor(client: HttpClient) {
    this.httpClient = client;
  }

  private getUrl(endpoint: string): string {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${API_BASE_URL}${cleanEndpoint}`;
  }

  async get<T>(endpoint: string, config?: RequestConfig): Promise<T> {
    const response = await this.httpClient.get<T>(
      this.getUrl(endpoint),
      config
    );
    return response.data;
  }

  async post<T>(
    endpoint: string,
    data?: unknown,
    config?: RequestConfig
  ): Promise<T> {
    const response = await this.httpClient.post<T>(
      this.getUrl(endpoint),
      data,
      config
    );
    return response.data;
  }

  async put<T>(
    endpoint: string,
    data?: unknown,
    config?: RequestConfig
  ): Promise<T> {
    const response = await this.httpClient.put<T>(
      this.getUrl(endpoint),
      data,
      config
    );
    return response.data;
  }

  async patch<T>(
    endpoint: string,
    data?: unknown,
    config?: RequestConfig
  ): Promise<T> {
    const response = await this.httpClient.patch<T>(
      this.getUrl(endpoint),
      data,
      config
    );
    return response.data;
  }

  async delete<T>(endpoint: string, config?: RequestConfig): Promise<T> {
    const response = await this.httpClient.delete<T>(
      this.getUrl(endpoint),
      config
    );
    return response.data;
  }
}

// Instantiate the service with the default client
export const api = new ApiService(new FetchHttpClient());
export default api;
