/**
 * Task Validation Schema
 *
 * Client-side validation rules for task forms.
 * Mirrors backend validation from TaskRequestDTO.
 *
 * @author Frontend Team
 * @version 1.0.0
 */

export interface ValidationRule {
  required?: boolean;
  maxLength?: number;
  minLength?: number;
  pattern?: RegExp;
  message: string;
}

export interface TaskValidationSchema {
  title: ValidationRule[];
  description: ValidationRule[];
}

/**
 * Validation error messages
 */
const MESSAGES = {
  title: {
    required: 'Title is required',
    maxLength: 'Title must be less than 200 characters',
    minLength: 'Title must be at least 1 character',
  },
  description: {
    maxLength: 'Description must be less than 2000 characters',
  },
};

/**
 * Task form validation schema
 * Ensures data meets backend requirements before submission
 */
export const taskSchema: TaskValidationSchema = {
  title: [
    { required: true, message: MESSAGES.title.required },
    { minLength: 1, message: MESSAGES.title.minLength },
    { maxLength: 200, message: MESSAGES.title.maxLength },
  ],
  description: [
    { maxLength: 2000, message: MESSAGES.description.maxLength },
  ],
};

/**
 * Validate a single field value against rules
 */
export function validateField(
  value: string | undefined | null,
  rules: ValidationRule[]
): string | null {
  for (const rule of rules) {
    // Required check
    if (rule.required && (!value || value.trim() === '')) {
      return rule.message;
    }

    // Skip further checks if value is empty and not required
    if (!value || value.trim() === '') {
      continue;
    }

    // Min length check
    if (rule.minLength !== undefined && value.length < rule.minLength) {
      return rule.message;
    }

    // Max length check
    if (rule.maxLength !== undefined && value.length > rule.maxLength) {
      return rule.message;
    }

    // Pattern check
    if (rule.pattern && !rule.pattern.test(value)) {
      return rule.message;
    }
  }

  return null;
}

/**
 * Validate entire task form
 */
export function validateTaskForm(values: {
  title?: string;
  description?: string | null;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  // Validate title
  const titleError = validateField(values.title, taskSchema.title);
  if (titleError) {
    errors.title = titleError;
  }

  // Validate description
  const descError = validateField(values.description || '', taskSchema.description);
  if (descError) {
    errors.description = descError;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export default taskSchema;
