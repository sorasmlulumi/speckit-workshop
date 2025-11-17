/**
 * Error handling utility with standard error codes and messages
 * Provides consistent error definitions across the application
 */

/**
 * Standard error codes for the application
 * Maps application error types to HTTP-like status codes
 */
export const ErrorCodes = {
  // Success codes (typically not used for errors)
  OK: { code: 200, message: 'OK' },

  // Client errors
  BAD_REQUEST: { code: 400, message: 'Bad request' },
  UNAUTHORIZED: { code: 401, message: 'Unauthorized' },
  FORBIDDEN: { code: 403, message: 'Forbidden' },
  NOT_FOUND: { code: 404, message: 'Not found' },

  // Album-specific errors
  ALBUM_NOT_FOUND: { code: 404, message: 'Album not found' },
  ALBUM_CREATE_FAILED: { code: 400, message: 'Failed to create album' },
  ALBUM_UPDATE_FAILED: { code: 400, message: 'Failed to update album' },
  ALBUM_DELETE_FAILED: { code: 400, message: 'Failed to delete album' },
  INVALID_ALBUM_DATA: { code: 400, message: 'Invalid album data' },

  // Photo-specific errors
  PHOTO_NOT_FOUND: { code: 404, message: 'Photo not found' },
  PHOTO_CREATE_FAILED: { code: 400, message: 'Failed to create photo' },
  PHOTO_UPDATE_FAILED: { code: 400, message: 'Failed to update photo' },
  PHOTO_DELETE_FAILED: { code: 400, message: 'Failed to delete photo' },
  INVALID_PHOTO_DATA: { code: 400, message: 'Invalid photo data' },

  // Order-specific errors
  ORDER_UPDATE_FAILED: { code: 400, message: 'Failed to update order' },
  INVALID_ORDER_DATA: { code: 400, message: 'Invalid order data' },

  // Database errors
  DATABASE_ERROR: { code: 500, message: 'Database error' },
  DATABASE_CONNECTION_FAILED: { code: 500, message: 'Failed to connect to database' },

  // File system errors
  FILE_NOT_FOUND: { code: 404, message: 'File not found' },
  FILE_READ_FAILED: { code: 500, message: 'Failed to read file' },
  FILE_WRITE_FAILED: { code: 500, message: 'Failed to write file' },

  // Server errors
  INTERNAL_SERVER_ERROR: { code: 500, message: 'Internal server error' },
  NOT_IMPLEMENTED: { code: 501, message: 'Not implemented' },
};

/**
 * Custom error class for application-specific errors
 */
export class AppError extends Error {
  /**
   * Create an application error
   * @param {string|object} codeOrMessage - Error code key or error definition object
   * @param {string} [details] - Additional error details
   * @param {Error} [originalError] - Original error if chaining
   */
  constructor(codeOrMessage, details = null, originalError = null) {
    let errorDef;

    // Handle both error code key and direct definition
    if (typeof codeOrMessage === 'string' && ErrorCodes[codeOrMessage]) {
      errorDef = ErrorCodes[codeOrMessage];
    } else if (typeof codeOrMessage === 'object' && codeOrMessage.code) {
      errorDef = codeOrMessage;
    } else {
      errorDef = { code: 500, message: codeOrMessage };
    }

    super(errorDef.message);
    this.name = 'AppError';
    this.code = errorDef.code;
    this.details = details;
    this.originalError = originalError;
    this.timestamp = new Date().toISOString();

    // Maintain proper prototype chain for instanceof checks
    Object.setPrototypeOf(this, AppError.prototype);
  }

  /**
   * Convert error to plain object for serialization
   * @returns {object} Plain object representation of error
   */
  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      details: this.details,
      timestamp: this.timestamp,
      stack: process.env.NODE_ENV === 'development' ? this.stack : undefined,
    };
  }

  /**
   * Get user-friendly error message
   * @returns {string} User-friendly message
   */
  getUserMessage() {
    const userMessages = {
      400: 'There was a problem with your request. Please check your input and try again.',
      401: 'You are not authorized to perform this action.',
      403: 'You do not have permission to perform this action.',
      404: 'The requested resource was not found.',
      500: 'An unexpected error occurred. Please try again later.',
    };

    return userMessages[this.code] || 'An unexpected error occurred.';
  }
}

/**
 * Check if error is an AppError
 * @param {Error} error - Error to check
 * @returns {boolean} True if error is an AppError
 */
export function isAppError(error) {
  return error instanceof AppError;
}

/**
 * Handle errors with logging and user-friendly messages
 * @param {Error} error - Error to handle
 * @param {object} [context] - Additional context for logging
 * @returns {object} Error information for UI display
 */
export function handleError(error, context = {}) {
  const appError = isAppError(error)
    ? error
    : new AppError('INTERNAL_SERVER_ERROR', error.message, error);

  const errorInfo = {
    message: appError.getUserMessage(),
    code: appError.code,
    details: appError.details,
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack,
      originalMessage: error.message,
    }),
  };

  // Log error with context
  console.error('[ERROR]', {
    ...errorInfo,
    context,
    timestamp: appError.timestamp,
  });

  return errorInfo;
}

export default {
  ErrorCodes,
  AppError,
  isAppError,
  handleError,
};
