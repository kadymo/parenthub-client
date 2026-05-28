import type {
  HttpClient,
  HttpResponse,
  RequestConfig,
} from '../http-client/http-client.interface';
import { AppError } from '../../errors/app-error/app-error.model';
import { logger } from '../../monitoring/logger/logger.service';

/**
 * Concrete implementation of HttpClient using the native browser Fetch API.
 */
export class FetchHttpClient implements HttpClient {
  private async request<T>(
    url: string,
    config: RequestConfig
  ): Promise<HttpResponse<T>> {
    const { params, data, ...customConfig } = config;

    // Add query parameters to URL
    let finalUrl = url;
    if (params) {
      const searchParams = new URLSearchParams(params);
      finalUrl = `${url}?${searchParams.toString()}`;
    }

    const isFormData = data instanceof FormData;
    const headers = new Headers(customConfig.headers);

    if (!isFormData && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const init: RequestInit = {
      ...customConfig,
      headers,
    };

    if (data) {
      init.body = isFormData ? (data as unknown as BodyInit) : JSON.stringify(data);
    }

    const startTime = performance.now();
    logger.debug(`HTTP Request: ${init.method} ${finalUrl}`, { data });

    try {
      const response = await fetch(finalUrl, init);
      const endTime = performance.now();
      const duration = endTime - startTime;

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message = errorData.message || `HTTP Error: ${response.status}`;

        logger.error(
          `HTTP Failure: ${init.method} ${finalUrl}`,
          {
            status: response.status,
            duration: `${duration.toFixed(2)}ms`,
          },
          errorData
        );

        throw new AppError(message, {
          status: response.status,
          context: { url: finalUrl, method: init.method, errorData },
        });
      }

      logger.info(`HTTP Success: ${init.method} ${finalUrl}`, {
        status: response.status,
        duration: `${duration.toFixed(2)}ms`,
      });

      // Handle empty bodies (204 No Content OR 200/other with no body)
      const contentType = response.headers.get('Content-Type') ?? '';
      const contentLength = response.headers.get('Content-Length');
      const hasBody =
        response.status !== 204 &&
        contentLength !== '0' &&
        contentType.includes('application/json');

      const resultData = hasBody ? await response.json() : ({} as T);

      return {
        data: resultData,
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;

      logger.error(`HTTP Network Error: ${init.method} ${finalUrl}`, {}, error);
      throw new AppError('Erro de conexão com o servidor.', {
        originalError: error,
        context: { url: finalUrl, method: init.method },
      });
    }
  }

  get<T>(url: string, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>(url, { ...config, method: 'GET' });
  }

  post<T>(
    url: string,
    data?: unknown,
    config?: RequestConfig
  ): Promise<HttpResponse<T>> {
    return this.request<T>(url, { ...config, method: 'POST', data });
  }

  put<T>(
    url: string,
    data?: unknown,
    config?: RequestConfig
  ): Promise<HttpResponse<T>> {
    return this.request<T>(url, { ...config, method: 'PUT', data });
  }

  patch<T>(
    url: string,
    data?: unknown,
    config?: RequestConfig
  ): Promise<HttpResponse<T>> {
    return this.request<T>(url, { ...config, method: 'PATCH', data });
  }

  delete<T>(url: string, config?: RequestConfig): Promise<HttpResponse<T>> {
    return this.request<T>(url, { ...config, method: 'DELETE' });
  }
}
