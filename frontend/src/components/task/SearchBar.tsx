import React, { useState, useCallback, useRef } from 'react';
import { debounce } from '../../lib/utils';

/**
 * SearchBar component for filtering tasks by title
 * 
 * Features:
 * - Debounced input to prevent excessive API calls
 * - Clear button to reset search
 * - Accessible with proper ARIA labels
 * 
 * @author Frontend Team
 * @version 1.0.0
 */

export interface SearchBarProps {
  /** Current search query value */
  value: string;
  /** Callback when search query changes (debounced) */
  onChange: (query: string) => void;
  /** Placeholder text for the input */
  placeholder?: string;
  /** Whether the search is disabled */
  disabled?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search tasks...',
  disabled = false,
}) => {
  // Local state for immediate input feedback
  const [inputValue, setInputValue] = useState(value);
  const [isTyping, setIsTyping] = useState(false);

  // Create debounced callback using useRef to maintain stable reference
  const debouncedOnChange = useRef(
    debounce((query: string) => {
      onChange(query);
      setIsTyping(false);
    }, 300)
  ).current;

  // Update local state when prop value changes
  React.useEffect(() => {
    setInputValue(value);
  }, [value]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    setIsTyping(true);
    debouncedOnChange(newValue);
  }, [debouncedOnChange]);

  const handleClear = useCallback(() => {
    setInputValue('');
    onChange('');
    setIsTyping(false);
  }, [onChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      handleClear();
    }
  }, [handleClear]);

  return (
    <div className={`search-bar ${disabled ? 'disabled' : ''}`}>
      <div className="search-bar__container">
        {/* Search Icon */}
        <div className="search-bar__icon">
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
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </div>

        {/* Input Field */}
        <input
          type="text"
          className="search-bar__input"
          placeholder={placeholder}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          aria-label="Search tasks"
          aria-describedby="search-hint"
        />

        {/* Loading indicator */}
        {isTyping && !disabled && (
          <div className="search-bar__loading" aria-label="Searching">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-spin"
            >
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
          </div>
        )}

        {/* Clear button */}
        {inputValue && !disabled && (
          <button
            type="button"
            className="search-bar__clear"
            onClick={handleClear}
            aria-label="Clear search"
            title="Clear search"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Hidden hint for accessibility */}
      <span id="search-hint" className="sr-only">
        Press Escape to clear search
      </span>
    </div>
  );
};

export default SearchBar;
