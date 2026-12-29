/**
 * TaskItem Component
 * 
 * Individual task card/component displaying task details with actions
 * for toggling completion and deleting the task.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

import React, { useState } from 'react';
import { Task } from '../../types/task';
import { formatRelativeTime } from '../../lib/utils';

/**
 * Props for TaskItem component
 */
interface TaskItemProps {
  /** Task data to display */
  task: Task;
  /** Callback when task completion is toggled */
  onToggleComplete: (id: number, completed: boolean) => void;
  /** Callback when task is deleted */
  onDelete: (id: number) => void;
  /** Callback when task is clicked for editing */
  onEdit?: (id: number) => void;
  /** Whether actions are currently loading */
  loading?: boolean;
}

/**
 * TaskItem - Displays a single task with completion toggle and delete actions
 */
export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggleComplete,
  onDelete,
  onEdit,
  loading = false,
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  /**
   * Handle checkbox toggle
   */
  const handleToggle = async () => {
    if (isToggling || loading) return;
    
    setIsToggling(true);
    try {
      await onToggleComplete(task.id, !task.completed);
    } finally {
      setIsToggling(false);
    }
  };

  /**
   * Handle delete with confirmation
   */
  const handleDeleteClick = () => {
    if (loading) return;
    setShowDeleteConfirm(true);
  };

  /**
   * Confirm delete
   */
  const handleConfirmDelete = () => {
    setShowDeleteConfirm(false);
    onDelete(task.id);
  };

  /**
   * Cancel delete
   */
  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  /**
   * Handle edit click
   */
  const handleEditClick = () => {
    if (onEdit) {
      onEdit(task.id);
    }
  };

  // Format relative time for display
  const relativeTime = formatRelativeTime(task.updatedAt);

  return (
    <div 
      className={`
        task-item
        ${task.completed ? 'task-item--completed' : ''}
        ${loading || isToggling ? 'task-item--loading' : ''}
      `}
      data-testid={`task-item-${task.id}`}
    >
      {/* Checkbox for completion toggle */}
      <div className="task-item__checkbox">
        <input
          type="checkbox"
          id={`task-checkbox-${task.id}`}
          checked={task.completed}
          onChange={handleToggle}
          disabled={loading || isToggling}
          className="task-item__input"
          aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        />
        <label 
          htmlFor={`task-checkbox-${task.id}`}
          className="task-item__checkbox-label"
        >
          <span className="task-item__checkmark"></span>
        </label>
      </div>

      {/* Task content */}
      <div 
        className="task-item__content"
        onClick={handleEditClick}
        role={onEdit ? 'button' : undefined}
        tabIndex={onEdit ? 0 : undefined}
      >
        <h3 className="task-item__title">
          {task.title}
        </h3>
        
        {task.description && (
          <p className="task-item__description">
            {task.description}
          </p>
        )}
        
        <span className="task-item__meta">
          Updated {relativeTime}
        </span>
      </div>

      {/* Actions */}
      <div className="task-item__actions">
        {onEdit && (
          <button
            className="task-item__btn task-item__btn--edit"
            onClick={handleEditClick}
            disabled={loading}
            aria-label={`Edit task: ${task.title}`}
            title="Edit task"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
        )}
        
        <button
          className="task-item__btn task-item__btn--delete"
          onClick={handleDeleteClick}
          disabled={loading}
          aria-label={`Delete task: ${task.title}`}
          title="Delete task"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <div className="task-item__confirm-overlay" role="dialog" aria-modal="true">
          <div className="task-item__confirm-dialog">
            <p className="task-item__confirm-text">
              Delete "{task.title}"?
            </p>
            <div className="task-item__confirm-actions">
              <button
                className="task-item__confirm-btn task-item__confirm-btn--cancel"
                onClick={handleCancelDelete}
              >
                Cancel
              </button>
              <button
                className="task-item__confirm-btn task-item__confirm-btn--delete"
                onClick={handleConfirmDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskItem;
