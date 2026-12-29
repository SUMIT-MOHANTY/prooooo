import { useState, useCallback, useEffect, useRef } from 'react';
import type { Task, TaskFilters, TaskCreateRequest, TaskUpdateRequest } from '../types/task';
import { apiClient } from '../lib/api-client';

/**
 * Hook return type for useTasks
 */
export interface UseTasksReturn {
  /** Array of filtered tasks */
  tasks: Task[];
  /** Loading state for initial fetch */
  loading: boolean;
  /** Error state with message */
  error: string | null;
  /** Current active filters */
  filters: TaskFilters;
  /** Refetch tasks from API */
  refetch: () => Promise<void>;
  /** Delete a task by ID */
  deleteTask: (id: number) => Promise<boolean>;
  /** Toggle task completion status */
  toggleTaskCompletion: (id: number) => Promise<boolean>;
  /** Update filters */
  setFilters: (filters: TaskFilters) => void;
  /** Set search query */
  setSearchQuery: (query: string) => void;
}

/**
 * Custom hook for task management operations
 * 
 * Encapsulates:
 * - Fetching tasks from API
 * - Client-side filtering by status and search query
 * - Task deletion with confirmation
 * - Toggle completion status
 * - Loading and error states
 * 
 * @returns {UseTasksReturn} All task state and operations
 */
export const useTasks = (): UseTasksReturn => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TaskFilters>({});
  const [searchQuery, setSearchQuery] = useState('');

  /**
   * Fetch tasks from the API
   */
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params: Record<string, string | boolean> = {};
      if (filters.completed !== undefined) {
        params.completed = filters.completed;
      }
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const response = await apiClient.request<Task[]>({
        method: 'GET',
        endpoint: '/api/tasks',
        params: Object.keys(params).length > 0 ? params : undefined,
      });

      if (response.success && response.data) {
        setTasks(response.data);
      } else {
        setError(response.error?.message || 'Failed to fetch tasks');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [filters.completed, searchQuery]);

  // Fetch tasks on mount and when filters/search change
  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  /**
   * Delete a task by ID
   * @param {number} id - Task ID to delete
   * @returns {Promise<boolean>} True if deletion succeeded
   */
  const deleteTask = useCallback(async (id: number): Promise<boolean> => {
    try {
      const response = await apiClient.request<void>({
        method: 'DELETE',
        endpoint: `/api/tasks/${id}`,
      });

      if (response.success) {
        // Remove task from local state for immediate UI update
        setTasks((prev) => prev.filter((t) => t.id !== id));
        return true;
      } else {
        setError(response.error?.message || 'Failed to delete task');
        return false;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred while deleting';
      setError(errorMessage);
      return false;
    }
  }, []);

  /**
   * Toggle task completion status
   * @param {number} id - Task ID to toggle
   * @returns {Promise<boolean>} True if toggle succeeded
   */
  const toggleTaskCompletion = useCallback(async (id: number): Promise<boolean> => {
    try {
      const response = await apiClient.request<Task>({
        method: 'PATCH',
        endpoint: `/api/tasks/${id}/complete`,
      });

      if (response.success && response.data) {
        // Update task in local state for immediate UI update
        setTasks((prev) =>
          prev.map((t) => (t.id === id ? response.data! : t))
        );
        return true;
      } else {
        setError(response.error?.message || 'Failed to update task');
        return false;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred while updating';
      setError(errorMessage);
      return false;
    }
  }, []);

  /**
   * Update filters
   */
  const updateFilters = useCallback((newFilters: TaskFilters) => {
    setFilters(newFilters);
  }, []);

  /**
   * Set search query
   */
  const updateSearchQuery = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  return {
    tasks,
    loading,
    error,
    filters,
    refetch: fetchTasks,
    deleteTask,
    toggleTaskCompletion,
    setFilters: updateFilters,
    setSearchQuery: updateSearchQuery,
  };
};

export default useTasks;
