/**
 * SearchBar Component
 * 
 * Provides a real-time search input for filtering tasks by title or description.
 * Features debounced search input with clear button and accessible design.
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

import { useState, useCallback } from 'react';
import { debounce } from '../../lib/utils';
import './SearchBar.css';

export interface SearchBarProps {
  /** Callback fired when search query changes (debounced) */
  onSearch: (query: string) => void;
  /** Optional placeholder text */
  placeholder?: string;
  /** Optional CSS class name */
  className?: string;
  /** Whether the search bar is disabled */
  disabled?: boolean;
  /** Debounce delay in milliseconds */
  debounceMs?: number;
}

/**
 * SearchBar Component
 * 
 * A search input with built-in debouncing for improved performance.
 * Includes clear button and search icon for enhanced UX.
 * 
 * @example
 * ```tsx
 * <SearchBar
 *   onSearch={(query) => fetchTasks({ search: query })}
 *   placeholder="Search tasks..."
 *   debounceMs={300}
 * />
 * ```
 */
export const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  placeholder = 'Search tasks...',
  className = '',
  disabled = false,
  debounceMs = 300,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Create debounced search function
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      onSearch(value);
      setIsSearching(false);
    }, debounceMs),
    [onSearch, debounceMs]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    setIsSearching(true);
    debouncedSearch(value);
  };

  const handleClear = () => {
    setInputValue('');
    setIsSearching(true);
    debouncedSearch('');
    
    // Focus the input after clearing
    const input = document.querySelector('.searchbar__input') as HTMLInputElement;
    input?.focus();
  };

  const wrapperClasses = [
    'searchbar',
    className,
    disabled && 'searchbar--disabled',
    isSearching && 'searchbar--searching',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={wrapperClasses} role="search" aria-label="Search tasks">
      <div className="searchbar__container">
        {/* Search Icon */}
        <div className="searchbar__icon-wrapper">
          <svg
            className="searchbar__icon"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
              clipRule="evenodd"
            />
          </svg>
        </div>

        {/* Search Input */}
        <input
          type="search"
          className="searchbar__input"
          placeholder={placeholder}
          value={inputValue}
          onChange={handleInputChange}
          disabled={disabled}
          aria-label="Search tasks"
          aria-describedby="searchbar-description"
        />

        {/* Loading Spinner */}
        {isSearching && (
          <div className="searchbar__spinner" aria-hidden="true">
            <div className="searchbar__spinner-circle"></div>
          </div>
        )}

        {/* Clear Button */}
        {inputValue && (
          <button
            type="button"
            className="searchbar__clear"
            onClick={handleClear}
            aria-label="Clear search"
            title="Clear search"
          >
            <svg
              className="searchbar__clear-icon"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Screen reader description */}
      <span id="searchbar-description" className="sr-only">
        Search will start after you stop typing for {debounceMs} milliseconds
      </span>
    </div>
  );
};

export default SearchBar;
