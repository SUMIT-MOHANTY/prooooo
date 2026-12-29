import { useState, useEffect, useCallback } from 'react';
import type { Task, TaskFilters, TaskSortOptions } from '../types/task';
import { api } from '../lib/api-client';
import { ApiError } from '../types/api';

export interface UseTasksReturn {
  tasks: Task[];
  filteredTasks: Task[];
  loading: boolean;
  error: string | null;
  filters: TaskFilters;
  searchQuery: string;
  sortOptions: TaskSortOptions;
  setFilters: (filters: TaskFilters) => void;
  setSearchQuery: (query: string) => void;
  setSortOptions: (options: TaskSortOptions) => void;
  fetchTasks: () => Promise<void>;
  createTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Task | null>;
  updateTask: (id: number, task: Partial<Task>) => Promise<Task | null>;
  deleteTask: (id: number) => Promise<boolean>;
  toggleTaskCompletion: (id: number) => Promise<boolean>;
  fetchTaskById: (id: number) => Promise<Task | null>;
  clearError: () => void;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export function useTasks(): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TaskFilters>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOptions, setSortOptions] = useState<TaskSortOptions>({
    field: 'createdAt',
    order: 'desc',
  });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<Task[]>('/tasks');
      setTasks(response.data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to fetch tasks';
      setError(message);
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (
    taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Task | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post<Task>('/tasks', taskData);
      const newTask = response.data;
      setTasks((prev) => [...prev, newTask]);
      return newTask;
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to create task';
      setError(message);
      console.error('Error creating task:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTask = useCallback(async (
    id: number,
    taskData: Partial<Task>
  ): Promise<Task | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.put<Task>(`/tasks/${id}`, taskData);
      const updatedTask = response.data;
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updatedTask : task))
      );
      return updatedTask;
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to update task';
      setError(message);
      console.error('Error updating task:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteTask = useCallback(async (id: number): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((task) => task.id !== id));
      return true;
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to delete task';
      setError(message);
      console.error('Error deleting task:', err);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleTaskCompletion = useCallback(async (id: number): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch<Task>(`/tasks/${id}`, {
        completed: !tasks.find((t) => t.id === id)?.completed,
      });
      const updatedTask = response.data;
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updatedTask : task))
      );
      return true;
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to toggle task';
      setError(message);
      console.error('Error toggling task:', err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [tasks]);

  const fetchTaskById = useCallback(async (id: number): Promise<Task | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<Task>(`/tasks/${id}`);
      return response.data;
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to fetch task';
      setError(message);
      console.error('Error fetching task:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Apply filters and sorting whenever tasks, filters, searchQuery, or sortOptions change
  useEffect(() => {
    let result = [...tasks];

    // Apply status filter
    if (filters.status !== undefined && filters.status !== 'all') {
      result = result.filter((task) =>
        filters.status === 'completed' ? task.completed : !task.completed
      );
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(query) ||
          (task.description?.toLowerCase().includes(query) ?? false)
      );
    }

    // Apply sorting
    result.sort((a, b) => {
      const { field, order } = sortOptions;
      const multiplier = order === 'asc' ? 1 : -1;

      switch (field) {
        case 'title':
          return multiplier * a.title.localeCompare(b.title);
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return multiplier * 1;
          if (!b.dueDate) return multiplier * -1;
          return (
            multiplier *
            (new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
          );
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          const aPriority = priorityOrder[a.priority || 'medium'];
          const bPriority = priorityOrder[b.priority || 'medium'];
          return multiplier * (aPriority - bPriority);
        case 'createdAt':
        default:
          return (
            multiplier *
            (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
          );
      }
    });

    setFilteredTasks(result);
  }, [tasks, filters, searchQuery, sortOptions]);

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return {
    tasks,
    filteredTasks,
    loading,
    error,
    filters,
    searchQuery,
    sortOptions,
    setFilters,
    setSearchQuery,
    setSortOptions,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    fetchTaskById,
    clearError,
  };
}
