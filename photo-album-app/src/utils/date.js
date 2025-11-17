/**
 * Date utility functions
 * Format, parse, and group dates for display
 */

/**
 * Format date to locale string
 * @param {Date|string} date - Date to format
 * @param {string} [format='MMMM YYYY'] - Format pattern
 * @returns {string} Formatted date string
 */
export function formatDate(date, format = 'MMMM YYYY') {
  try {
    const dateObj = date instanceof Date ? date : new Date(date);

    if (isNaN(dateObj.getTime())) {
      return 'Invalid date';
    }

    const year = dateObj.getFullYear();
    const month = dateObj.getMonth();
    const dayOfMonth = dateObj.getDate();
    const dayOfWeek = dateObj.getDay();

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];

    const dayNames = [
      'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
    ];

    const replacements = {
      YYYY: year,
      YY: String(year).slice(-2),
      MMMM: monthNames[month],
      MMM: monthNames[month].slice(0, 3),
      MM: String(month + 1).padStart(2, '0'),
      M: month + 1,
      DDDD: dayNames[dayOfWeek],
      DDD: dayNames[dayOfWeek].slice(0, 3),
      DD: String(dayOfMonth).padStart(2, '0'),
      D: dayOfMonth,
    };

    let result = format;
    for (const [key, value] of Object.entries(replacements)) {
      result = result.replace(new RegExp(key, 'g'), value);
    }

    return result;
  } catch {
    return 'Invalid date';
  }
}

/**
 * Get month-year string for grouping
 * @param {Date|string} date - Date to group
 * @returns {string} Month-year string (e.g., "2025-11")
 */
export function getMonthYear(date) {
  try {
    const dateObj = date instanceof Date ? date : new Date(date);
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  } catch {
    return null;
  }
}

/**
 * Parse ISO 8601 date string
 * @param {string} dateString - ISO date string
 * @returns {Date|null} Parsed date or null if invalid
 */
export function parseDate(dateString) {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return null;
    }
    return date;
  } catch {
    return null;
  }
}

/**
 * Get ISO string representation of date
 * @param {Date} [date] - Date to convert (defaults to now)
 * @returns {string} ISO 8601 string
 */
export function toISOString(date = new Date()) {
  return date.toISOString();
}

/**
 * Compare two dates
 * @param {Date|string} date1 - First date
 * @param {Date|string} date2 - Second date
 * @returns {number} Negative if date1 < date2, 0 if equal, positive if date1 > date2
 */
export function compareDate(date1, date2) {
  const d1 = date1 instanceof Date ? date1.getTime() : new Date(date1).getTime();
  const d2 = date2 instanceof Date ? date2.getTime() : new Date(date2).getTime();

  if (isNaN(d1) || isNaN(d2)) {
    return 0;
  }

  return d1 - d2;
}

/**
 * Get start of day for a date
 * @param {Date|string} [date] - Date (defaults to today)
 * @returns {Date} Start of day (00:00:00)
 */
export function getStartOfDay(date = new Date()) {
  const dateObj = date instanceof Date ? date : new Date(date);
  const start = new Date(dateObj);
  start.setHours(0, 0, 0, 0);
  return start;
}

/**
 * Get end of day for a date
 * @param {Date|string} [date] - Date (defaults to today)
 * @returns {Date} End of day (23:59:59)
 */
export function getEndOfDay(date = new Date()) {
  const dateObj = date instanceof Date ? date : new Date(date);
  const end = new Date(dateObj);
  end.setHours(23, 59, 59, 999);
  return end;
}

/**
 * Group dates by month-year
 * @param {Array<object>} items - Array of items with date property
 * @param {string} dateField - Name of date field in items
 * @returns {object} Grouped items by month-year
 */
export function groupByMonth(items, dateField = 'createdAt') {
  const grouped = {};

  items.forEach((item) => {
    const date = item[dateField];
    if (!date) {
      return;
    }

    const monthYear = getMonthYear(date);
    if (!monthYear) {
      return;
    }

    if (!grouped[monthYear]) {
      grouped[monthYear] = [];
    }

    grouped[monthYear].push(item);
  });

  // Sort groups by month-year descending (most recent first)
  const sorted = {};
  Object.keys(grouped)
    .sort()
    .reverse()
    .forEach((key) => {
      sorted[key] = grouped[key];
    });

  return sorted;
}

export default {
  formatDate,
  getMonthYear,
  parseDate,
  toISOString,
  compareDate,
  getStartOfDay,
  getEndOfDay,
  groupByMonth,
};
