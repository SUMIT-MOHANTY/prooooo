/**
 * Task Type Definitions
 * 
 * TypeScript interfaces matching the backend TaskResponseDTO and TaskRequestDTO.
 * These types provide full type safety for task operations throughout the frontend.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

/**
 * Task interface matching TaskResponseDTO from backend.
 * Includes all fields returned by the API for existing tasks.
 */
export interface Task {
  /** Unique identifier for the task */
  id: number;
  
  /** Title of the task (required, max 200 chars) */
  title: string;
  
  /** Detailed description of the task (optional) */
  description: string | null;
  
  /** Completion status of the task */
  completed: boolean;
  
  /** ISO 8601 timestamp when the task was created */
  createdAt: string;
  
  /** ISO 8601 timestamp when the task was last updated */
  updatedAt: string;
}

/**
 * TaskCreateRequest interface matching TaskRequestDTO.
 * Omits system-generated fields (id, timestamps).
 * All fields are optional for partial updates.
 */
export interface TaskCreateRequest {
  /** Title of the task (required for creation) */
  title?: string;
  
  /** Detailed description of the task (optional) */
  description?: string | null;
  
  /** Completion status of the task (optional, defaults to false) */
  completed?: boolean;
}

/**
 * TaskUpdateRequest interface for full task updates.
 * Requires title to be provided.
 */
export interface TaskUpdateRequest {
  /** Title of the task (required) */
  title: string;
  
  /** Detailed description of the task (optional) */
  description?: string | null;
  
  /** Completion status of the task (optional) */
  completed?: boolean;
}

/**
 * Task filters for list queries
 */
export interface TaskFilters {
  /** Filter by completion status */
  completed?: boolean;
  
  /** Search by title (case-insensitive partial match) */
  search?: string;
}

/**
 * Sort options for task lists
 */
export type TaskSortField = 'createdAt' | 'updatedAt' | 'title';
export type TaskSortOrder = 'asc' | 'desc';

export interface TaskSortOptions {
  field: TaskSortField;
  order: TaskSortOrder;
}

/**
 * Task statistics for dashboard displays
 */
export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  completionRate: number;
}

/**
 * Task form validation errors
 */
export interface TaskValidationErrors {
  title?: string;
  description?: string;
  general?: string;
}

/**
 * Task list view modes
 */
export type TaskViewMode = 'list' | 'grid';

/**
 * Task priority levels (for future enhancement)
 */
export type TaskPriority = 'low' | 'medium' | 'high';

/**
 * Complete task with extended metadata (for future enhancement)
 */
export interface TaskWithMetadata extends Task {
  /** Days since task was created */
  daysSinceCreated: number;
  
  /** Days since last update */
  daysSinceUpdated: number;
  
  /** Whether task is overdue (for tasks with due dates) */
  isOverdue?: boolean;
}
