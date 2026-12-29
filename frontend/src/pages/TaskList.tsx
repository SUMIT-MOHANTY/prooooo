/**
 * TaskList Page
 * 
 * Main task list page with fetching, display, filtering, search,
 * delete confirmation, and navigation to create/edit.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '../hooks/useTasks';
import { TaskItem } from '../components/task/TaskItem';
import { TaskFilter, FilterType } from '../components/task/TaskFilter';
import { SearchBar } from '../components/task/SearchBar';

/**
 * TaskList Page Component
 */
const TaskList: React.FC = () => {
  const navigate = useNavigate();
  
  // Use custom hook for task management
  const {
    tasks,
    filteredTasks,
    loading,
    error,
    filters,
    searchQuery,
    setFilters,
    setSearchQuery,
    refetch,
    deleteTask,
    toggleTaskCompletion,
  } = useTasks();

  /**
   * Calculate counts for filter badges
   */
  const counts = {
    all: tasks.length,
    active: tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length,
  };

  /**
   * Get current filter type based on filters state
   */
  const currentFilter: FilterType = 
    filters.completed === undefined ? 'all' :
    filters.completed === false ? 'active' : 'completed';

  /**
   * Handle filter change
   */
  const handleFilterChange = useCallback((filter: FilterType) => {
    setFilters({
      ...filters,
      completed: filter === 'all' ? undefined : filter === 'completed',
    });
  }, [filters, setFilters]);

  /**
   * Handle navigation to create task
   */
  const handleCreateTask = useCallback(() => {
    navigate('/tasks/new');
  }, [navigate]);

  /**
   * Handle navigation to edit task
   */
  const handleEditTask = useCallback((id: number) => {
    navigate(`/tasks/${id}/edit`);
  }, [navigate]);

  /**
   * Handle delete with success feedback
   */
  const handleDelete = useCallback(async (id: number) => {
    const success = await deleteTask(id);
    if (success) {
      // Could trigger toast notification here
      console.log('Task deleted successfully');
    }
  }, [deleteTask]);

  /**
   * Render loading state
   */
  if (loading && tasks.length === 0) {
    return (
      <div className="task-list task-list--loading">
        <div className="task-list__header">
          <h1 className="task-list__title">Tasks</h1>
        </div>
        <div className="task-list__loading">
          <div className="task-list__spinner" aria-hidden="true"></div>
          <p>Loading tasks...</p>
        </div>
      </div>
    );
  }

  /**
   * Render error state
   */
  if (error && tasks.length === 0) {
    return (
      <div className="task-list task-list--error">
        <div className="task-list__header">
          <h1 className="task-list__title">Tasks</h1>
        </div>
        <div className="task-list__error" role="alert">
          <p className="task-list__error-title">Failed to load tasks</p>
          <p className="task-list__error-message">{error}</p>
          <button 
            className="task-list__retry-btn"
            onClick={refetch}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="task-list">
      {/* Header */}
      <div className="task-list__header">
        <h1 className="task-list__title">
          Tasks
          {loading && <span className="task-list__loading-indicator" aria-hidden="true">⟳</span>}
        </h1>
        <button 
          className="task-list__create-btn"
          onClick={handleCreateTask}
          aria-label="Create new task"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Task
        </button>
      </div>

      {/* Controls: Search and Filter */}
      <div className="task-list__controls">
        <div className="task-list__search">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by title..."
            disabled={loading}
          />
        </div>
        <TaskFilter
          currentFilter={currentFilter}
          onFilterChange={handleFilterChange}
          counts={counts}
          disabled={loading}
        />
      </div>

      {/* Task List */}
      <div className="task-list__content">
        {filteredTasks.length === 0 ? (
          /* Empty State */
          <div className="task-list__empty">
            <div className="task-list__empty-icon" aria-hidden="true">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <h3 className="task-list__empty-title">
              {searchQuery || filters.completed !== undefined
                ? 'No tasks found'
                : 'No tasks yet'}
            </h3>
            <p className="task-list__empty-text">
              {searchQuery || filters.completed !== undefined
                ? 'Try adjusting your search or filters'
                : 'Get started by creating your first task'}
            </p>
            {!searchQuery && filters.completed === undefined && (
              <button 
                className="task-list__empty-btn"
                onClick={handleCreateTask}
              >
                Create Task
              </button>
            )}
          </div>
        ) : (
          /* Task Items */
          <ul className="task-list__items" role="list" aria-label="Task list">
            {filteredTasks.map((task) => (
              <li key={task.id} className="task-list__item">
                <TaskItem
                  task={task}
                  onToggleComplete={toggleTaskCompletion}
                  onDelete={handleDelete}
                  onEdit={handleEditTask}
                  loading={loading}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Bottom stats */}
      {filteredTasks.length > 0 && (
        <div className="task-list__footer">
          <p className="task-list__stats">
            Showing {filteredTasks.length} of {tasks.length} tasks
            {counts.completed > 0 && (
              <span> • {Math.round((counts.completed / counts.all) * 100)}% complete</span>
            )}
          </p>
        </div>
      )}
    </div>
  );
};

export default TaskList;
