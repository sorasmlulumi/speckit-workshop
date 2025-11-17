/**
 * Validation utility functions
 * Provides common validation rules for data validation
 */

/**
 * Validate that a value is not empty
 * @param {*} value - Value to validate
 * @returns {boolean} True if value is not empty
 */
export function validateRequired(value) {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  return value !== null && value !== undefined;
}

/**
 * Validate string length
 * @param {string} value - String to validate
 * @param {number} [minLength] - Minimum length
 * @param {number} [maxLength] - Maximum length
 * @returns {boolean} True if string is within length constraints
 */
export function validateLength(value, minLength = 1, maxLength = Infinity) {
  if (typeof value !== 'string') {
    return false;
  }
  const len = value.trim().length;
  return len >= minLength && len <= maxLength;
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if email is valid format
 */
export function validateEmail(email) {
  if (typeof email !== 'string') {
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.toLowerCase());
}

/**
 * Validate ISO 8601 datetime format
 * @param {string} dateString - Date string to validate
 * @returns {boolean} True if valid ISO 8601 format
 */
export function validateISODate(dateString) {
  if (typeof dateString !== 'string') {
    return false;
  }
  try {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  } catch {
    return false;
  }
}

/**
 * Validate that number is positive
 * @param {number} value - Number to validate
 * @returns {boolean} True if positive
 */
export function validatePositiveNumber(value) {
  return typeof value === 'number' && value > 0;
}

/**
 * Validate that number is non-negative
 * @param {number} value - Number to validate
 * @returns {boolean} True if non-negative
 */
export function validateNonNegativeNumber(value) {
  return typeof value === 'number' && value >= 0;
}

/**
 * Validate that value is a valid JSON string
 * @param {string} jsonString - String to validate as JSON
 * @returns {boolean} True if valid JSON
 */
export function validateJSON(jsonString) {
  if (typeof jsonString !== 'string') {
    return false;
  }
  try {
    JSON.parse(jsonString);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check for required field errors
 * @private
 */
function checkRequired(field, value, rule) {
  if (rule.required && !validateRequired(value)) {
    return `Field "${field}" is required`;
  }
  return null;
}

/**
 * Check for type errors
 * @private
 */
function checkType(field, value, rule) {
  if (rule.type && typeof value !== rule.type) {
    return `Field "${field}" must be of type ${rule.type}`;
  }
  return null;
}

/**
 * Check for length errors
 * @private
 */
function checkLength(field, value, rule) {
  if (rule.minLength && !validateLength(value, rule.minLength)) {
    return `Field "${field}" must be at least ${rule.minLength} characters`;
  }
  if (rule.maxLength && !validateLength(value, 0, rule.maxLength)) {
    return `Field "${field}" must be at most ${rule.maxLength} characters`;
  }
  return null;
}

/**
 * Check for pattern errors
 * @private
 */
function checkPattern(field, value, rule) {
  if (rule.pattern && !rule.pattern.test(value)) {
    return `Field "${field}" has invalid format`;
  }
  return null;
}

/**
 * Check for custom errors
 * @private
 */
function checkCustom(field, value, rule) {
  if (rule.custom && !rule.custom(value)) {
    return `Field "${field}" is invalid`;
  }
  return null;
}

/**
 * Validate a single field against its rule
 * @private
 * @param {string} field - Field name
 * @param {*} value - Field value
 * @param {object} rule - Validation rule
 * @returns {string|null} Error message if invalid, null if valid
 */
function validateField(field, value, rule) {
  const requiredError = checkRequired(field, value, rule);
  if (requiredError) {
    return requiredError;
  }

  if (value === null || value === undefined) {
    return null;
  }

  const typeError = checkType(field, value, rule);
  if (typeError) {
    return typeError;
  }

  const lengthError = checkLength(field, value, rule);
  if (lengthError) {
    return lengthError;
  }

  const patternError = checkPattern(field, value, rule);
  if (patternError) {
    return patternError;
  }

  const customError = checkCustom(field, value, rule);
  if (customError) {
    return customError;
  }

  return null;
}

/**
 * Validate object against schema
 * @param {object} obj - Object to validate
 * @param {object} schema - Validation schema with field rules
 * @returns {object} { valid: boolean, errors: string[] }
 */
export function validateObject(obj, schema) {
  const errors = [];

  for (const [field, rule] of Object.entries(schema)) {
    const value = obj[field];
    const error = validateField(field, value, rule);

    if (error) {
      errors.push(error);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export default {
  validateRequired,
  validateLength,
  validateEmail,
  validateISODate,
  validatePositiveNumber,
  validateNonNegativeNumber,
  validateJSON,
  validateObject,
};
