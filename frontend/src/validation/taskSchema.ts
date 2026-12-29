/**
 * Task Validation Schema
 *
 * Client-side validation rules for task forms.
 * Mirrors backend validation from TaskRequestDTO.
 *
 * @author Frontend Team
 * @version 1.0.0
 */

/**
 * Validation error for a single field
 */
export interface ValidationError {
  field: string;
  message: string;
}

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
 * Validate a single field value against validation rules
 * Returns the first error message found, or null if valid
 */
export const validateField = (
  value: string,
  rules: ValidationRule[]
): string | null => {
  for (const rule of rules) {
    if (rule.required && (!value || value.trim() === '')) {
      return rule.message;
    }
    if (rule.minLength && value.length < rule.minLength) {
      return rule.message;
    }
    if (rule.maxLength && value.length > rule.maxLength) {
      return rule.message;
    }
    if (rule.pattern && !rule.pattern.test(value)) {
      return rule.message;
    }
  }
  return null;
};

/**
 * Validate the entire task form
 * Returns an array of validation errors, or empty array if valid
 */
export const validateTaskForm = (
  values: { title: string; description: string }
): ValidationError[] => {
  const errors: ValidationError[] = [];

  const titleError = validateField(values.title, taskSchema.title);
  if (titleError) {
    errors.push({ field: 'title', message: titleError });
  }

  const descriptionError = validateField(values.description, taskSchema.description);
  if (descriptionError) {
    errors.push({ field: 'description', message: descriptionError });
  }

  return errors;
};
