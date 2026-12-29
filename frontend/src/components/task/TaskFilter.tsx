/**
 * TaskFilter Component
 * 
 * Filter buttons for task completion status.
 * Provides All/Active/Completed filter options with visual active states.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

import React from 'react';

/**
 * Filter type for task completion status
 */
export type FilterType = 'all' | 'active' | 'completed';

/**
 * Props for TaskFilter component
 */
interface TaskFilterProps {
  /** Currently active filter */
  currentFilter: FilterType;
  /** Called when filter changes */
  onFilterChange: (filter: FilterType) => void;
}

/**
 * Handles cases where label is returned as an object
 */
const getLabelText = (label: string): string => {
  return label;
};

/**
 * TaskFilter Component
 * 
 * Renders filter buttons for All, Active, and Completed tasks.
 * Highlights the active filter with distinct styling.
 */
export const TaskFilter: React.FC<TaskFilterProps> = ({
  currentFilter,
  onFilterChange,
}) => {
  /**
   * Filter configuration with type-safe labels
   */
  const filters: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
  ];

  return (
    <div className="task-filter" role="group" aria-label="Filter tasks by status">
      {filters.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          className={`task-filter__button ${currentFilter === value ? 'task-filter__button--active' : ''}`}
          onClick={() => onFilterChange(value)}
          aria-pressed={currentFilter === value}
          aria-label={`Show ${label.toLowerCase()} tasks`}
        >
          {getLabelText(label)}
        </button>
      ))}
    </div>
  );
};

export default TaskFilter;
