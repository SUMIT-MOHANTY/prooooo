/**
 * SearchBar Component
 * 
 * Input field for search functionality with debounced input handling.
 * Includes animation support and loading state.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

import { useState, useCallback, useEffect } from 'react';
import './SearchBar.css';

export interface SearchBarProps {
  /** Current search query value */
  value?: string;
  /** Callback when search query changes */
  onSearch: (query: string) => void;
  /** Placeholder text for the input field */
  placeholder?: string;
  /** Optional CSS class for custom styling */
  className?: string;
  /** Optional flag to disable the input field */
  disabled?: boolean;
}

/**
 * Simple debounce function
 */
function useDebounce<T extends (...args: string[]) => void>(
  callback: T,
  delay: number
): (...args: string[]) => void {
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);

  const debouncedCallback = useCallback(
    (...args: string[]) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      const id = setTimeout(() => {
        callback(...args);
      }, delay);
      setTimeoutId(id);
    },
    [callback, delay, timeoutId]
  );

  useEffect(() => {
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [timeoutId]);

  return debouncedCallback;
}

/**
 * SearchBar Component
 * 
 * Provides a search input with debounced change handling, clear button,
 * and accessible labeling. Features animated focus states and transitions.
 * 
 * Features:
 * - Debounced 300ms input handler for performance
 * - Clear button with smooth fade animation
 * - Accessible aria-label and search icon
 * - Focus ring with transition animations
 * - Loading state spinner support
 */
export const SearchBar: React.FC<SearchBarProps> = ({
  value = '',
  onSearch,
  placeholder = 'Search tasks...',
  className = '',
  disabled = false,
}) => {
  const [localValue, setLocalValue] = useState(value);

  // Sync with external value
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Debounced search callback
  const debouncedSearch = useDebounce(onSearch, 300);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    debouncedSearch(newValue);
  };

  const handleClear = () => {
    setLocalValue('');
    onSearch('');
  };

  const showClearButton = localValue.length > 0;

  return (
    <div className={`search-bar ${className}`}>
      <div className="search-bar__container">
        {/* Search Icon */}
        <div className="search-bar__icon-wrapper" aria-hidden="true">
          <svg
            className="search-bar__icon"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        <input
          type="text"
          className="search-bar__input"
          value={localValue}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          aria-label="Search tasks"
        />

        {/* Clear Button */}
        {showClearButton && (
          <button
            type="button"
            className="search-bar__clear"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <svg
              className="search-bar__clear-icon"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
