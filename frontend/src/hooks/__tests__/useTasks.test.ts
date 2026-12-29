/**
 * Unit tests for useTasks hook
 * Tests CRUD operations, filtering, and error handling
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useTasks } from '../useTasks';
import type { Task } from '../../types/task';

// Mock the api client
const mockGet = vi.fn();
const mockPost = vi.fn();
const mockPut = vi.fn();
const mockPatch = vi.fn();
const mockDelete = vi.fn();

vi.mock('../../lib/api-client', () => ({
  api: {
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
    put: (...args: unknown[]) => mockPut(...args),
    patch: (...args: unknown[]) => mockPatch(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
  },
}));

describe('useTasks Hook', () => {
  const mockTasks: Task[] = [
    {
      id: 1,
      title: 'Task 1',
      description: 'Description 1',
      completed: false,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
    {
      id: 2,
      title: 'Task 2',
      description: 'Description 2',
      completed: true,
      createdAt: '2024-01-02T00:00:00Z',
      updatedAt: '2024-01-02T00:00:00Z',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('fetchTasks', () => {
    it('should fetch tasks successfully', async () => {
      mockGet.mockResolvedValueOnce({ data: mockTasks });

      const { result } = renderHook(() => useTasks());

      await act(async () => {
        await result.current.fetchTasks();
      });

      expect(result.current.tasks).toEqual(mockTasks);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
    });

    it('should handle fetch errors', async () => {
      mockGet.mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() => useTasks());

      await act(async () => {
        await result.current.fetchTasks();
      });

      expect(result.current.tasks).toEqual([]);
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBe('Failed to fetch tasks');
    });
  });

  describe('createTask', () => {
    it('should create a new task successfully', async () => {
      const newTask = {
        title: 'New Task',
        description: 'New Description',
        completed: false,
      };
      const createdTask: Task = {
        id: 3,
        ...newTask,
        createdAt: '2024-01-03T00:00:00Z',
        updatedAt: '2024-01-03T00:00:00Z',
      };

      mockPost.mockResolvedValueOnce({ data: createdTask });
      mockGet.mockResolvedValueOnce({ data: mockTasks });

      const { result } = renderHook(() => useTasks());

      await act(async () => {
        await result.current.fetchTasks();
      });

      await act(async () => {
        const created = await result.current.createTask(newTask);
        expect(created).toEqual(createdTask);
      });

      expect(result.current.tasks).toHaveLength(1);
      expect(result.current.tasks[0]).toEqual(createdTask);
    });

    it('should handle create errors', async () => {
      const newTask = {
        title: 'New Task',
        description: 'New Description',
        completed: false,
      };

      mockPost.mockRejectedValueOnce(new Error('Validation error'));

      const { result } = renderHook(() => useTasks());

      await act(async () => {
        const created = await result.current.createTask(newTask);
        expect(created).toBeNull();
      });

      expect(result.current.error).toBe('Failed to create task');
    });
  });

  describe('updateTask', () => {
    it('should update an existing task', async () => {
      mockGet.mockResolvedValueOnce({ data: mockTasks });

      const { result } = renderHook(() => useTasks());

      await act(async () => {
        await result.current.fetchTasks();
      });

      const updatedTask = { ...mockTasks[0], title: 'Updated Title' };
      mockPut.mockResolvedValueOnce({ data: updatedTask });

      await act(async () => {
        const task = await result.current.updateTask(1, { title: 'Updated Title' });
        expect(task).toEqual(updatedTask);
      });
    });

    it('should handle update errors', async () => {
      mockPut.mockRejectedValueOnce(new Error('Task not found'));

      const { result } = renderHook(() => useTasks());

      await act(async () => {
        const task = await result.current.updateTask(999, { title: 'Updated' });
        expect(task).toBeNull();
      });

      expect(result.current.error).toBe('Failed to update task');
    });
  });

  describe('deleteTask', () => {
    it('should delete a task successfully', async () => {
      mockGet.mockResolvedValueOnce({ data: mockTasks });
      mockDelete.mockResolvedValueOnce({});

      const { result } = renderHook(() => useTasks());

      await act(async () => {
        await result.current.fetchTasks();
      });

      await act(async () => {
        const deleted = await result.current.deleteTask(1);
        expect(deleted).toBe(true);
      });

      expect(result.current.tasks).toHaveLength(1);
      expect(result.current.tasks.find((t) => t.id === 1)).toBeUndefined();
    });

    it('should handle delete errors', async () => {
      mockDelete.mockRejectedValueOnce(new Error('Task not found'));

      const { result } = renderHook(() => useTasks());

      await act(async () => {
        const deleted = await result.current.deleteTask(999);
        expect(deleted).toBe(false);
      });

      expect(result.current.error).toBe('Failed to delete task');
    });
  });

  describe('toggleTaskCompletion', () => {
    it('should toggle task completion status', async () => {
      mockGet.mockResolvedValueOnce({ data: mockTasks });
      
      const toggledTask = { ...mockTasks[0], completed: true };
      mockPatch.mockResolvedValueOnce({ data: toggledTask });

      const { result } = renderHook(() => useTasks());

      await act(async () => {
        await result.current.fetchTasks();
      });

      await act(async () => {
        const success = await result.current.toggleTaskCompletion(1);
        expect(success).toBe(true);
      });

      expect(mockPatch).toHaveBeenCalledWith('/tasks/1', { completed: true });
    });
  });

  describe('clearError', () => {
    it('should clear error state', async () => {
      mockGet.mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() => useTasks());

      await act(async () => {
        await result.current.fetchTasks();
      });

      expect(result.current.error).toBe('Failed to fetch tasks');

      await act(async () => {
        await result.current.clearError();
      });

      expect(result.current.error).toBeNull();
    });
  });

  describe('fetchTaskById', () => {
    it('should fetch a single task by ID', async () => {
      mockGet.mockResolvedValueOnce({ data: mockTasks[0] });

      const { result } = renderHook(() => useTasks());

      let task: Task | null = null;
      await act(async () => {
        task = await result.current.fetchTaskById(1);
      });

      expect(task).toEqual(mockTasks[0]);
      expect(mockGet).toHaveBeenCalledWith('/tasks/1');
    });

    it('should handle fetch by ID errors', async () => {
      mockGet.mockRejectedValueOnce(new Error('Task not found'));

      const { result } = renderHook(() => useTasks());

      await act(async () => {
        const task = await result.current.fetchTaskById(999);
        expect(task).toBeNull();
      });

      expect(result.current.error).toBe('Failed to fetch task');
    });
  });
});
