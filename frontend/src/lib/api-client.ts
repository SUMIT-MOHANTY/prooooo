/**
 * API Client
 * 
 * Centralized API client for all task operations with error handling.
 * Uses fetch API with configurable base URL via environment variable.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

import { 
  Task, 
  TaskCreateRequest, 
  TaskUpdateRequest, 
  TaskFilters 
} from '../types/task';
import { ApiError, RequestConfig, API_ENDPOINTS } from '../types/api';
import { buildUrl } from './utils';

/**
 * API base URL from environment variable or default to /api
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Default request timeout in milliseconds
 */
const DEFAULT_TIMEOUT = 30000;

/**
 * Makes an HTTP request with timeout and error handling
 */
async function request<T>(
  endpoint: string, 
  config: RequestConfig = {}
): Promise<T> {
  const { params, timeout = DEFAULT_TIMEOUT, ...restConfig } = config;
  
  // Build full URL with query parameters
  let url = `${API_BASE_URL}${endpoint}`;
  if (params) {
    url = buildUrl(url, params);
  }

  // Create abort controller for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      signal: controller.signal,
      ...restConfig,
    });

    clearTimeout(timeoutId);

    // Handle empty responses (204 No Content)
    if (response.status === 204) {
      return undefined as T;
    }

    // Parse response body
    let data: unknown;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    // Handle error responses
    if (!response.ok) {
      const message = isObject(data) && typeof data.message === 'string'
        ? data.message
        : `HTTP error! status: ${response.status}`;
      
      const details = isObject(data) && isObject(data.errors) 
        ? data.errors as Record<string, string[]>
        : undefined;

      throw new ApiError(
        response.status,
        message,
        details,
        endpoint
      );
    }

    return data as T;
  } catch (error) {
    clearTimeout(timeoutId);

    // Handle abort/timeout errors
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(
        408,
        'Request timeout. Please check your connection and try again.',
        undefined,
        endpoint
      );
    }

    // Re-throw ApiError instances
    if (error instanceof ApiError) {
      throw error;
    }

    // Wrap unknown errors
    const message = error instanceof Error ? error.message : 'An unexpected error occurred';
    throw new ApiError(0, message, undefined, endpoint);
  }
}

/**
 * Type guard for checking if value is an object
 */
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * ApiClient class with methods for all task operations
 */
export class ApiClient {
  /**
   * Get all tasks with optional filtering
   * 
   * @param filters - Optional filters for completion status and search
   * @returns Promise resolving to array of tasks
   */
  async getTasks(filters?: TaskFilters): Promise<Task[]> {
    const params: Record<string, string | boolean | undefined> = {};
    
    if (filters?.completed !== undefined) {
      params.completed = filters.completed;
    }
    
    if (filters?.search && filters.search.trim()) {
      params.search = filters.search.trim();
    }

    return request<Task[]>(API_ENDPOINTS.TASKS, { 
      method: 'GET', 
      params 
    });
  }

  /**
   * Get a single task by ID
   * 
   * @param id - Task ID
   * @returns Promise resolving to task
   * @throws ApiError if task not found (404)
   */
  async getTask(id: number): Promise<Task> {
    return request<Task>(API_ENDPOINTS.TASK_BY_ID(id), { 
      method: 'GET' 
    });
  }

  /**
   * Create a new task
   * 
   * @param data - Task creation data
   * @returns Promise resolving to created task
   * @throws ApiError if validation fails (400)
   */
  async createTask(data: TaskCreateRequest): Promise<Task> {
    return request<Task>(API_ENDPOINTS.TASKS, { 
      method: 'POST', 
      body: JSON.stringify(data) 
    });
  }

  /**
   * Update an existing task
   * 
   * @param id - Task ID
   * @param data - Task update data
   * @returns Promise resolving to updated task
   * @throws ApiError if task not found (404) or validation fails (400)
   */
  async updateTask(id: number, data: TaskUpdateRequest): Promise<Task> {
    return request<Task>(API_ENDPOINTS.TASK_BY_ID(id), { 
      method: 'PUT', 
      body: JSON.stringify(data) 
    });
  }

  /**
   * Delete a task
   * 
   * @param id - Task ID
   * @returns Promise that resolves when deleted
   * @throws ApiError if task not found (404)
   */
  async deleteTask(id: number): Promise<void> {
    return request<void>(API_ENDPOINTS.TASK_BY_ID(id), { 
      method: 'DELETE' 
    });
  }

  /**
   * Toggle the completion status of a task
   * 
   * @param id - Task ID
   * @returns Promise resolving to updated task with toggled status
   * @throws ApiError if task not found (404)
   */
  async toggleComplete(id: number): Promise<Task> {
    return request<Task>(API_ENDPOINTS.TASK_TOGGLE(id), { 
      method: 'PATCH' 
    });
  }

  /**
   * Search tasks by title
   * 
   * @param searchTerm - Search string for title
   * @returns Promise resolving to array of matching tasks
   */
  async searchTasks(searchTerm: string): Promise<Task[]> {
    return request<Task[]>(API_ENDPOINTS.TASKS, { 
      method: 'GET',
      params: { search: searchTerm }
    });
  }
}

/**
 * Default ApiClient instance for convenience
 */
export const apiClient = new ApiClient();

/**
 * Raw API client methods for advanced use cases
 */
export const api = {
  get: <T>(endpoint: string, params?: Record<string, string | number | boolean | undefined>) =>
    request<T>(endpoint, { method: 'GET', params }),
  
  post: <T>(endpoint: string, data: unknown) =>
    request<T>(endpoint, { method: 'POST', body: JSON.stringify(data) }),
  
  put: <T>(endpoint: string, data: unknown) =>
    request<T>(endpoint, { method: 'PUT', body: JSON.stringify(data) }),
  
  patch: <T>(endpoint: string, data?: unknown) =>
    request<T>(endpoint, { 
      method: 'PATCH', 
      body: data ? JSON.stringify(data) : undefined 
    }),
  
  delete: <T>(endpoint: string) =>
    request<T>(endpoint, { method: 'DELETE' }),
};

export default apiClient;
