import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../hooks/useTasks';
import { TaskItem } from '../components/task/TaskItem';
import { TaskFilter, FilterType } from '../components/task/TaskFilter';
import { SearchBar } from '../components/task/SearchBar';
import { useToast } from '../context/ToastContext';
import { Task } from '../types/task';

interface TaskFilterProps {
  currentFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  counts: {
    all: number;
    active: number;
    completed: number;
  };
  disabled?: boolean;
}

export const TaskList: React.FC = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const {
    filteredTasks,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    deleteTask,
    toggleTaskCompletion,
    fetchTasks,
  } = useTasks();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const handleFilterChange = useCallback(
    (filter: FilterType) => {
      setFilters({ ...filters, status: filter });
    },
    [filters, setFilters]
  );

  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
    },
    [setSearchQuery]
  );

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchTasks();
    setIsRefreshing(false);
  }, [fetchTasks]);

  const handleDelete = useCallback(
    async (id: number) => {
      if (deleteConfirmId === id) {
        const success = await deleteTask(id);
        if (success) {
          showSuccess('Task deleted successfully');
        } else {
          showError('Failed to delete task');
        }
        setDeleteConfirmId(null);
      } else {
        setDeleteConfirmId(id);
        // Auto-clear confirmation after 3 seconds
        setTimeout(() => setDeleteConfirmId((prev) => (prev === id ? null : prev)), 3000);
      }
    },
    [deleteConfirmId, deleteTask, showSuccess, showError]
  );

  const handleToggleComplete = useCallback(
    async (id: number) => {
      const success = await toggleTaskCompletion(id);
      if (success) {
        showSuccess('Task status updated');
      } else {
        showError('Failed to update task');
      }
    },
    [toggleTaskCompletion, showSuccess, showError]
  );

  const handleEdit = useCallback(
    (task: Task) => {
      navigate(`/tasks/${task.id}/edit`);
    },
    [navigate]
  );

  const handleCreateNew = useCallback(() => {
    navigate('/tasks/new');
  }, [navigate]);

  // Calculate counts for filter tabs
  const counts = {
    all: filteredTasks.length,
    active: filteredTasks.filter((t) => !t.completed).length,
    completed: filteredTasks.filter((t) => t.completed).length,
  };

  const currentFilter: FilterType = filters.status || 'all';

  if (loading && !filteredTasks.length) {
    return (
      <div className="task-list-loading">
        <div className="spinner-large" />
        <p>Loading tasks...</p>
      </div>
    );
  }

  return (
    <div className="task-list-container">
      <div className="task-list-header">
        <div className="task-list-title-section">
          <h1>My Tasks</h1>
          <span className="task-count">{filteredTasks.length} tasks</span>
        </div>
        <button
          className="btn btn-primary btn-new-task"
          onClick={handleCreateNew}
          disabled={loading}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Task
        </button>
      </div>

      <div className="task-list-controls">
        <SearchBar
          value={searchQuery}
          onSearch={handleSearch}
          placeholder="Search tasks..."
          disabled={loading}
        />
        <button
          className={`btn btn-icon refresh-btn ${isRefreshing ? 'spinning' : ''}`}
          onClick={handleRefresh}
          disabled={loading || isRefreshing}
          title="Refresh tasks"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2" />
          </svg>
        </button>
      </div>

      <TaskFilter
        currentFilter={currentFilter}
        onFilterChange={handleFilterChange}
        counts={counts}
        disabled={loading}
      />

      {error && (
        <div className="error-banner" role="alert">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{error}</span>
          <button onClick={handleRefresh} className="retry-btn">
            Retry
          </button>
        </div>
      )}

      <div className="task-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
            </svg>
            <h3>No tasks found</h3>
            <p>
              {searchQuery
                ? `No tasks match "${searchQuery}"`
                : filters.status === 'completed'
                ? 'No completed tasks yet'
                : filters.status === 'active'
                ? 'No active tasks - great job!'
                : 'Get started by creating your first task'}
            </p>
            {!searchQuery && !filters.status && (
              <button className="btn btn-primary" onClick={handleCreateNew}>
                Create Task
              </button>
            )}
          </div>
        ) : (
          filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={() => handleToggleComplete(task.id)}
              onEdit={() => handleEdit(task)}
              onDelete={() => handleDelete(task.id)}
              isConfirmingDelete={deleteConfirmId === task.id}
            />
          ))
        )}
      </div>
    </div>
  );
};
