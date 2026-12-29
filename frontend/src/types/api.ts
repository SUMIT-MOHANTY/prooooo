/**
 * API Type Definitions
 * 
 * Core API types for error handling, responses, and status tracking.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

/**
 * Custom API Error class with status code and message.
 * Provides structured error information for API failures.
 */
export class ApiError extends Error {
  /** HTTP status code */
  status: number;
  
  /** Human-readable error message */
  message: string;
  
  /** Optional detailed error data from response */
  details?: Record<string, string[]>;
  
  /** Timestamp when the error occurred */
  timestamp: string;
  
  /** Original endpoint that caused the error */
  endpoint?: string;

  constructor(
    status: number,
    message: string,
    details?: Record<string, string[]>,
    endpoint?: string
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.message = message;
    this.details = details;
    this.timestamp = new Date().toISOString();
    this.endpoint = endpoint;
  }

  /**
   * Check if error is a client error (4xx)
   */
  isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  /**
   * Check if error is a server error (5xx)
   */
  isServerError(): boolean {
    return this.status >= 500 && this.status < 600;
  }

  /**
   * Check if error is a not found (404)
   */
  isNotFound(): boolean {
    return this.status === 404;
  }

  /**
   * Check if error is a validation error (400)
   */
  isValidationError(): boolean {
    return this.status === 400;
  }

  /**
   * Get formatted error message for display
   */
  getDisplayMessage(): string {
    if (this.status === 404) {
      return 'The requested resource was not found.';
    }
    if (this.status === 400) {
      return this.message || 'Invalid request. Please check your input.';
    }
    if (this.status === 401) {
      return 'You are not authorized. Please log in.';
    }
    if (this.status === 403) {
      return 'You do not have permission to perform this action.';
    }
    if (this.status >= 500) {
      return 'A server error occurred. Please try again later.';
    }
    return this.message || 'An unexpected error occurred.';
  }
}

/**
 * Standard API response wrapper
 */
export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

/**
 * Pagination metadata for list responses
 */
export interface PaginationMeta {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

/**
 * Paginated API response
 */
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: PaginationMeta;
}

/**
 * API request states for UI loading states
 */
export type ApiRequestState = 'idle' | 'loading' | 'success' | 'error';

/**
 * API operation result
 */
export interface ApiResult<T> {
  data?: T;
  error?: ApiError;
  loading: boolean;
}

/**
 * Request configuration options
 */
export interface RequestConfig extends RequestInit {
  /** Query parameters to append to URL */
  params?: Record<string, string | number | boolean | undefined>;
  
  /** Whether to include credentials */
  withCredentials?: boolean;
  
  /** Request timeout in milliseconds */
  timeout?: number;
}

/**
 * HTTP methods
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * API endpoint definitions
 */
export const API_ENDPOINTS = {
  TASKS: '/tasks',
  TASK_BY_ID: (id: number) => `/tasks/${id}`,
  TASK_TOGGLE: (id: number) => `/tasks/${id}/complete`,
  TASK_SEARCH: '/tasks/search',
} as const;

/**
 * Problem detail structure (RFC 7807)
 */
export interface ProblemDetail {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  [key: string]: unknown;
}
