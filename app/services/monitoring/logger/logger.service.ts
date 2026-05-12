/**
 * Observability interface for logging and monitoring events.
 */

export enum LogLevel {
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
  DEBUG = 'debug',
}

export interface LogMetadata {
  [key: string]: unknown;
}

export interface Logger {
  info(message: string, metadata?: LogMetadata): void;
  warn(message: string, metadata?: LogMetadata): void;
  error(message: string, metadata?: LogMetadata, error?: unknown): void;
  debug(message: string, metadata?: LogMetadata): void;
}

/**
 * Standard implementation that logs to the browser console.
 * Only logs DEBUG and INFO in development.
 */
class ConsoleLogger implements Logger {
  private isDev =
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    import.meta.env.DEV;

  info(message: string, metadata?: LogMetadata): void {
    if (this.isDev) {
      console.info(`[INFO] ${message}`, metadata || '');
    }
  }

  warn(message: string, metadata?: LogMetadata): void {
    console.warn(`[WARN] ${message}`, metadata || '');
  }

  error(message: string, metadata?: LogMetadata, error?: unknown): void {
    console.error(`[ERROR] ${message}`, { ...metadata, error });
    // Future integration: Sentry.captureException(error, { extra: metadata });
  }

  debug(message: string, metadata?: LogMetadata): void {
    if (this.isDev) {
      console.debug(`[DEBUG] ${message}`, metadata || '');
    }
  }
}

export const logger: Logger = new ConsoleLogger();
export default logger;
