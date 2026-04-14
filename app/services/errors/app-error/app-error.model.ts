/**
 * Custom application error class to handle API and domain errors
 * with consistent metadata and context.
 */

export interface ErrorContext {
  [key: string]: unknown;
}

export class AppError extends Error {
  public readonly status?: number;
  public readonly code?: string;
  public readonly context?: ErrorContext;
  public readonly originalError?: unknown;

  constructor(
    message: string,
    options: {
      status?: number;
      code?: string;
      context?: ErrorContext;
      originalError?: unknown;
    } = {}
  ) {
    super(message);
    this.name = 'AppError';
    this.status = options.status;
    this.code = options.code;
    this.context = options.context;
    this.originalError = options.originalError;

    // Maintain proper stack trace (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  /**
   * Helper to check if an error is an AppError
   */
  public static isAppError(error: unknown): error is AppError {
    return error instanceof AppError;
  }
}
