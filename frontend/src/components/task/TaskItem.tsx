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
import './TaskItem.css';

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
          className="task-item__checkbox-input"
          aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        />
        <label 
          htmlFor={`task-checkbox-${task.id}`}
          className="task-item__checkbox-label"
        >
          <span className="task-item__checkbox-custom">
            <svg 
              className="task-item__checkbox-checkmark" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="3"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
        </label>
      </div>

      {/* Task Content */}
      <div className="task-item__content">
        <button 
          className="task-item__title"
          onClick={handleEditClick}
          disabled={loading}
          title="Click to edit task"
        >
          {task.title}
        </button>
        
        {task.description && (
          <p className="task-item__description">
            {task.description}
          </p>
        )}
        
        <div className="task-item__meta">
          <span className="task-item__meta-date">
            Updated {relativeTime}
          </span>
          {task.completed && (
            <span className="task-item__meta-status task-item__meta-status--completed">
              Completed
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="task-item__actions">
        <button
          className="task-item__action-btn task-item__action-btn--edit"
          onClick={handleEditClick}
          disabled={loading}
          aria-label="Edit task"
          title="Edit task"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 013 0 3 3 0 010 3l-9.5 9.5L7 18l2-2 9.5-9.5z" />
          </svg>
        </button>
        
        <button
          className="task-item__action-btn task-item__action-btn--delete"
          onClick={handleDeleteClick}
          disabled={loading}
          aria-label="Delete task"
          title="Delete task"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
          </svg>
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="task-item__modal">
          <div className="task-item__modal-content">
            <h3 className="task-item__modal-title">Delete Task?</h3>
            <p className="task-item__modal-text">
              Are you sure you want to delete "{task.title}"? This action cannot be undone.
            </p>
            <div className="task-item__modal-actions">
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
