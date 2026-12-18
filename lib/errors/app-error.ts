import axios from 'axios';

export type ErrorCode =
  | 'NETWORK_OFFLINE'
  | 'TIMEOUT'
  | 'CANCELED'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'UPLOAD_INVALID'
  | 'SERVER_ERROR'
  | 'UNKNOWN';

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status?: number;
  readonly recoverable: boolean;

  constructor(
    message: string,
    code: ErrorCode = 'UNKNOWN',
    options?: { status?: number; recoverable?: boolean }
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = options?.status;
    this.recoverable = options?.recoverable ?? true;
  }
}

export function isCanceledError(error: unknown): boolean {
  if (error instanceof AppError && error.code === 'CANCELED') return true;
  if (axios.isAxiosError(error) && error.code === 'ERR_CANCELED') return true;
  if (
    error instanceof Error &&
    (error.name === 'CanceledError' || error.name === 'AbortError')
  ) {
    return true;
  }
  return false;
}

export function isNetworkUnavailableError(error: unknown): boolean {
  if (error instanceof AppError) {
    return error.code === 'NETWORK_OFFLINE' || error.code === 'TIMEOUT';
  }
  if (axios.isAxiosError(error)) {
    return (
      !error.response ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED' ||
      error.code === 'ECONNREFUSED'
    );
  }
  if (error instanceof TypeError && /fetch|network/i.test(error.message)) {
    return true;
  }
  return false;
}

/**
 * Converts arbitrary thrown errors into a safe, patient-friendly AppError
 * without exposing raw stack traces or sensitive backend details.
 */
export function normalizeError(
  error: unknown,
  fallbackMessage = 'Something went wrong. Please try again.'
): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    if (error.code === 'ERR_CANCELED') {
      return new AppError('Request was cancelled.', 'CANCELED', {
        recoverable: true,
      });
    }

    if (error.code === 'ECONNABORTED') {
      return new AppError(
        'The service took too long to respond. Please try again.',
        'TIMEOUT',
        { recoverable: true }
      );
    }

    if (!error.response) {
      return new AppError(
        'Unable to reach the medical service right now. Check your connection or switch to Demo Mode.',
        'NETWORK_OFFLINE',
        { recoverable: true }
      );
    }

    const status = error.response.status;
    const rawData = error.response.data as
      | { message?: unknown; error?: unknown }
      | undefined;
    const serverMessage =
      typeof rawData?.message === 'string'
        ? rawData.message.slice(0, 240)
        : typeof rawData?.error === 'string'
          ? rawData.error.slice(0, 240)
          : undefined;

    if (status === 401) {
      return new AppError(
        serverMessage || 'Your session has expired. Please sign in again.',
        'UNAUTHORIZED',
        { status }
      );
    }
    if (status === 403) {
      return new AppError(
        'You do not have permission to perform this action.',
        'FORBIDDEN',
        { status }
      );
    }
    if (status === 404) {
      return new AppError(
        serverMessage || 'The requested medical record could not be found.',
        'NOT_FOUND',
        { status }
      );
    }
    if (status === 400 || status === 422) {
      return new AppError(
        serverMessage || 'Please check the information provided and try again.',
        'VALIDATION',
        { status }
      );
    }
    if (status >= 500) {
      return new AppError(
        'Our medical service encountered a temporary issue. Please try again shortly.',
        'SERVER_ERROR',
        { status }
      );
    }

    return new AppError(serverMessage || fallbackMessage, 'UNKNOWN', { status });
  }

  if (error instanceof Error) {
    return new AppError(error.message || fallbackMessage, 'UNKNOWN');
  }

  return new AppError(fallbackMessage, 'UNKNOWN');
}
