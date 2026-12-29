/**
 * TaskFilter Component
 * 
 * Provides filtering options for the task list with status-based tabs.
 * Supports All, Active, and Completed filter states with styled pill buttons.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

import './TaskFilter.css';

export type FilterType = 'all' | 'active' | 'completed';

interface TaskFilterProps {
  /** Current active filter state */
  currentFilter: FilterType;
  /** Callback when filter is changed */
  onFilterChange: (filter: FilterType) => void;
  /** Optional CSS class for custom styling */
  className?: string;
  /** Optional flag to disable all filter buttons */
  disabled?: boolean;
}

/**
 * TaskFilter Component
 * 
 * Renders a pill-style filter button group for task status filtering.
 * Features smooth transitions, disabled states, and responsive layout.
 * 
 * Features:
 * - Three filter states: All, Active, Completed
 * - Active state highlighting with gradient accent
 * - Hover and focus state styling
 * - Disabled state for loading/submitting
 * - Accessible aria-pressed attributes
 */
export const TaskFilter: React.FC<TaskFilterProps> = ({
  currentFilter,
  onFilterChange,
  className = '',
  disabled = false,
}) => {
  const filters: { type: FilterType; label: string; icon: string }[] = [
    { type: 'all', label: 'All Tasks', icon: '≡' },
    { type: 'active', label: 'Active', icon: '○' },
    { type: 'completed', label: 'Completed', icon: '✓' },
  ];

  return (
    <div className={`task-filter ${className}`} role="group" aria-label="Task filters">
      {filters.map(({ type, label, icon }) => (
        <button
          key={type}
          type="button"
          className={`task-filter__button ${currentFilter === type ? 'task-filter__button--active' : ''}`}
          onClick={() => onFilterChange(type)}
          disabled={disabled}
          aria-pressed={currentFilter === type}
        >
          <span className="task-filter__icon" aria-hidden="true">
            {icon}
          </span>
          <span className="task-filter__label">{label}</span>
        </button>
      ))}
    </div>
  );
};

export default TaskFilter;
