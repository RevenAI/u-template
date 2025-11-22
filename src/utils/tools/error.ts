/**
 * Application-specific custom error class.
 * 
 * This class standardizes error handling across the system
 * by providing structured error metadata (status_code, error_code, 
 * operational flags, retry hints, etc.) and helper factory methods 
 * for common HTTP errors.
 * 
 * It extends the native JavaScript Error class while adding:
 * - Operational vs. programmer error distinction
 * - Auto timestamping
 * - Optional filesystem logging
 * - Built-in helpers for sending safe client responses
 * - Strong typing via AppErrorProps
 */

import { env_config } from "../../config/settings/env.js";

/**
 * Defines the shape of data required to construct an AppError instance.
 */
export interface AppErrorProps {
  status_code: number;                  // HTTP status code (e.g., 400, 404, 500)
  status?: string;                      // HTTP status text ("fail" or "error")
  message: string;                      // Error message
  error_code?: string | null;           // Optional custom error identifier
  is_operational?: boolean;             // Indicates if error is trusted/expected
  log_error?: boolean;                  // Whether to write to logs
  name?: string | null;                 // Custom error name
  details?: Record<string, any>;        // Extra metadata useful for debugging
  retry_after?: number;                 // Retry-after seconds for rate-limit errors
  limit?: number;                       // Rate-limit maximum
  reset?: number;                       // Rate-limit reset timestamp
}

/**
 * Central error-handling class for the application.
 * Provides:
 * - Structured metadata
 * - Logging support
 * - Utility methods for formatting
 * - Static factory methods for common HTTP errors.
 */
class AppError extends Error {
  status_code: number;
  status?: string;
  error_code?: string | null;
  is_operational: boolean;
  log_error: boolean;
  timestamp: Date;
  name: string;
  details?: Record<string, any>;
  retry_after?: number;
  limit?: number;
  reset?: number;

  /**
   * Create a new AppError instance.
   *
   * @param {AppErrorProps} props - Error configuration properties.
   */
  constructor({
    status_code,
    status,
    message,
    error_code = null,
    is_operational = true,
    log_error = true,
    name = null,
    details = undefined,
    retry_after = undefined,
    limit = undefined,
    reset = undefined,
  }: AppErrorProps) {
    super(message);

    // Core metadata
    this.status_code = status_code || 500;
    this.status = status || (String(status_code).startsWith("4") ? "fail" : "error");
    this.error_code = error_code;
    this.is_operational = is_operational;
    this.log_error = log_error;
    this.timestamp = new Date();
    this.name = name || "AppError";
    this.details = details;

    // Retry-related metadata (rate limiting)
    this.retry_after = retry_after;
    this.limit = limit;
    this.reset = reset;

    // Include stack trace only in non-production environments
    if (!env_config.is_prod_mode) {
      Error.captureStackTrace(this, this.constructor);
    }

    // Automatically log error if configured to do so
    if (this.log_error) {
      this.log_to_file();
    }
  }

  /**
   * Writes error details to a log file.
   * NOTE: current implementation creates log message text only.
   * File writing should be implemented in the logger service.
   */
  async log_to_file(): Promise<void> {
    const separator = "................................................";
    const log_message = `\n${separator}\n${this.name || "Error"}: ${
      this.message
    }\nStack trace: ${this.stack}\n${separator}`;

    // TODO: Hook into actual logger or file writer here
  }

  /**
   * Format error details for logging/debugging (includes stack trace).
   *
   * @returns {object} Detailed error metadata
   */
  to_log_format(): object {
    return {
      status_code: this.status_code,
      message: this.message,
      error_code: this.error_code,
      is_operational: this.is_operational,
      timestamp: this.timestamp,
      stack: this.stack,
      name: this.name,
    };
  }

  /**
   * Format error details for safe client-facing responses.
   * Omits stack traces and internal flags.
   *
   * @returns {object} Safe error response
   */
  to_client_format(): object {
    return {
      status_code: this.status_code,
      message: this.message,
      ...(this.error_code && { error_code: this.error_code }),
      ...(this.details && { details: this.details }),
    };
  }

  /**
   * Adds retry metadata for rate-limit responses.
   * @param limit - Maximum allowed requests
   * @param reset - Reset UNIX timestamp
   * @param retry_after - Seconds before retry is allowed
   */
  with_retry_after(limit: number, reset: number, retry_after: number): this {
    this.limit = limit;
    this.reset = reset;
    this.retry_after = retry_after;
    return this;
  }

  // --------------------------------------------------------------
  // Factory methods for common HTTP errors
  // --------------------------------------------------------------

  static bad_request(message: string, error_code: string | null = null): AppError {
    return new AppError({ status_code: 400, message, error_code });
  }

  static unauthorized(message: string, error_code: string | null = null): AppError {
    return new AppError({ status_code: 401, message, error_code });
  }

  static forbidden(message: string, error_code: string | null = null): AppError {
    return new AppError({ status_code: 403, message, error_code });
  }

  static not_found(message: string, error_code: string | null = null): AppError {
    return new AppError({ status_code: 404, message, error_code });
  }

  static unprocessable_entity(message: string, error_code: string | null = null): AppError {
    return new AppError({ status_code: 422, message, error_code });
  }

  static conflict(message: string, error_code: string | null = null): AppError {
    return new AppError({ status_code: 409, message, error_code });
  }

  static internal_server_error(
    message: string = "Something went wrong.",
    error_code: string | null = null
  ): AppError {
    return new AppError({ status_code: 500, message, error_code, is_operational: false });
  }

  static service_unavailable(
    message: string = "Service temporarily unavailable",
    error_code: string | null = null
  ): AppError {
    return new AppError({ status_code: 503, message, error_code, is_operational: false });
  }

  static too_many_requests(
    message: string = "Too many requests, please try again later",
    error_code: string | null = null
  ): AppError {
    return new AppError({ status_code: 429, message, error_code, is_operational: false });
  }

  static payload_too_large(
    message: string = "Payload Too Large",
    error_code: string | null = null
  ): AppError {
    return new AppError({ status_code: 413, message, error_code, is_operational: false });
  }

  /**
   * Type guard for checking whether an unknown error is an AppError instance.
   */
  static is_app_error(error: any): error is AppError {
    return error instanceof AppError;
  }

  /**
   * Converts a native system-level error (e.g., ENOENT) into an AppError.
   */
  static from_system_error(system_error: Error): AppError {
    const { message, name } = system_error;
    const code = (system_error as NodeJS.ErrnoException).code;

    const status_code = code === "ENOENT" ? 404 : 500;
    const is_operational = code === "ENOENT" || code === "EACCES";

    return new AppError({
      status_code,
      message: message || "A system error occurred.",
      error_code: code,
      is_operational,
      log_error: true,
      name,
    });
  }
}

export { AppError as app_error };
