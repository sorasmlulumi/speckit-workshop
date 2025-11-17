/**
 * Logger service with structured logging
 * Provides DEBUG, INFO, WARN, ERROR levels with consistent formatting
 */

/**
 * Log levels
 */
const LogLevel = {
  DEBUG: { level: 0, name: 'DEBUG', color: '#7c3aed' },
  INFO: { level: 1, name: 'INFO', color: '#2563eb' },
  WARN: { level: 2, name: 'WARN', color: '#ea580c' },
  ERROR: { level: 3, name: 'ERROR', color: '#dc2626' },
};

/**
 * Logger service for structured logging
 */
class Logger {
  constructor(minLevel = LogLevel.INFO) {
    this.minLevel = minLevel;
    this.isDevelopment = process.env.NODE_ENV === 'development';
  }

  /**
   * Format log message with styling
   * @private
   * @param {object} level - Log level object
   * @param {string} context - Context/module name
   * @param {string} message - Log message
   * @param {object} data - Additional data to log
   * @returns {array} Arguments for console methods
   */
  _format(level, context, message, data = {}) {
    const timestamp = new Date().toISOString();
    const prefix = `%c[${level.name}]%c [${timestamp}] ${context}:`;

    if (this.isDevelopment) {
      return [
        prefix,
        `color: ${level.color}; font-weight: bold;`,
        'color: #64748b;',
        message,
        ...(Object.keys(data).length > 0 ? [data] : []),
      ];
    }

    // eslint-disable-next-line no-console
    return [
      `[${level.name}] [${timestamp}] ${context}: ${message}`,
      ...(Object.keys(data).length > 0 ? [data] : []),
    ];
  }

  /**
   * Internal log method
   * @private
   */
  _log(level, context, message, data) {
    if (level.level < this.minLevel.level) {
      return;
    }

    const args = this._format(level, context, message, data);

    if (level === LogLevel.ERROR || level === LogLevel.WARN) {
      // eslint-disable-next-line no-console
      console.warn(...args);
    } else {
      // eslint-disable-next-line no-console
      console.log(...args);
    }
  }

  /**
   * Log debug message
   * @param {string} context - Context/module name
   * @param {string} message - Log message
   * @param {object} [data] - Additional data to log
   */
  debug(context, message, data) {
    this._log(LogLevel.DEBUG, context, message, data);
  }

  /**
   * Log info message
   * @param {string} context - Context/module name
   * @param {string} message - Log message
   * @param {object} [data] - Additional data to log
   */
  info(context, message, data) {
    this._log(LogLevel.INFO, context, message, data);
  }

  /**
   * Log warning message
   * @param {string} context - Context/module name
   * @param {string} message - Log message
   * @param {object} [data] - Additional data to log
   */
  warn(context, message, data) {
    this._log(LogLevel.WARN, context, message, data);
  }

  /**
   * Log error message
   * @param {string} context - Context/module name
   * @param {string} message - Log message
   * @param {object} [data] - Additional data to log
   */
  error(context, message, data) {
    this._log(LogLevel.ERROR, context, message, data);
  }

  /**
   * Set minimum log level
   * @param {object} level - Log level to set as minimum
   */
  setMinLevel(level) {
    this.minLevel = level;
  }
}

// Export singleton instance and LogLevel
export const logger = new Logger(LogLevel.INFO);
export { LogLevel };
export default logger;
