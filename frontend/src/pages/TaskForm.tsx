import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTasks } from '../hooks/useTasks';
import { useToast } from '../context/ToastContext';
import type { Task } from '../types/task';
import { ValidationError, validateTaskForm } from '../validation/taskSchema';

interface FormData {
  title: string;
  description: string;
  completed: boolean;
}

interface FormErrors {
  title?: string;
  description?: string;
  general?: string;
}

export const TaskForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const {
    createTask,
    updateTask,
    fetchTaskById,
    loading: hookLoading,
    error: hookError,
  } = useTasks();

  const isEditMode = Boolean(id);
  const taskId = id ? parseInt(id, 10) : null;

  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    completed: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(isEditMode);

  // Fetch task data in edit mode
  useEffect(() => {
    if (isEditMode && taskId) {
      const loadTask = async () => {
        setIsFetching(true);
        try {
          const task = await fetchTaskById(taskId);
          if (task) {
            setFormData({
              title: task.title,
              description: task.description || '',
              completed: task.completed,
            });
          } else {
            setErrors({ general: 'Task not found' });
            showError('Task not found');
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to load task';
          setErrors({ general: message });
          showError(message);
        } finally {
          setIsFetching(false);
        }
      };
      loadTask();
    }
  }, [isEditMode, taskId, fetchTaskById, showError]);

  const validateForm = (): boolean => {
    const validation = validateTaskForm(formData);
    if (!validation.isValid) {
      const formErrors: FormErrors = {};
      validation.errors.forEach((error: ValidationError) => {
        if (error.field === 'title') formErrors.title = error.message;
        if (error.field === 'description') formErrors.description = error.message;
      });
      setErrors(formErrors);
      return false;
    }
    setErrors({});
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      showError('Please fix the validation errors');
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      if (isEditMode && taskId) {
        const result = await updateTask(taskId, formData);
        if (result) {
          showSuccess('Task updated successfully!');
          navigate('/');
        } else {
          throw new Error('Failed to update task');
        }
      } else {
        const result = await createTask(formData);
        if (result) {
          showSuccess('Task created successfully!');
          navigate('/');
        } else {
          throw new Error('Failed to create task');
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setErrors({ general: message });
      showError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    // Clear field error on change
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleCancel = () => {
    navigate('/');
  };

  const loading = isLoading || hookLoading || isFetching;

  return (
    <div className="task-form-container">
      <div className="task-form-header">
        <h1>{isEditMode ? 'Edit Task' : 'Create New Task'}</h1>
        <p className="task-form-subtitle">
          {isEditMode
            ? 'Update your task details below'
            : 'Add a new task to your list'}
        </p>
      </div>

      {errors.general && (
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
          <span>{errors.general}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="task-form" noValidate>
        <div className="form-group">
          <label htmlFor="title" className="form-label">
            Title <span className="required">*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            className={`form-input ${errors.title ? 'error' : ''}`}
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter task title"
            disabled={loading}
            maxLength={255}
            required
          />
          {errors.title && (
            <span className="error-message" role="alert">
              {errors.title}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="description" className="form-label">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            className={`form-input form-textarea ${errors.description ? 'error' : ''}`}
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter task description (optional)"
            disabled={loading}
            rows={4}
          />
          {errors.description && (
            <span className="error-message" role="alert">
              {errors.description}
            </span>
          )}
        </div>

        {isEditMode && (
          <div className="form-group form-checkbox">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="completed"
                checked={formData.completed}
                onChange={handleChange}
                disabled={loading}
              />
              <span>Mark as completed</span>
            </label>
          </div>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" />
                {isEditMode ? 'Updating...' : 'Creating...'}
              </>
            ) : isEditMode ? (
              'Update Task'
            ) : (
              'Create Task'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
