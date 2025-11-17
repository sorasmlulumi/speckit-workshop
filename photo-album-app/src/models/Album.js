/**
 * Album Data Model
 * Represents a collection of photos with metadata
 */

import { validateRequired, validateLength, validateISODate } from '../utils/validation.js';
import { formatDate, getMonthYear } from '../utils/date.js';
import { AppError } from '../utils/errors.js';

/**
 * Album class for album data
 */
export class Album {
  /**
   * Create an album instance
   * @param {object} data - Album data
   * @param {number} [data.id] - Album ID (undefined for new albums)
   * @param {string} data.title - Album title (auto-generated from date)
   * @param {string|Date} data.dateCreated - Album creation date
   * @param {string} [data.thumbnailPath] - Path to album thumbnail
   * @param {number} [data.photoCount=0] - Number of photos in album
   * @param {string} [data.createdAt] - Record creation timestamp
   * @param {string} [data.updatedAt] - Record update timestamp
   */
  constructor(data = {}) {
    this.id = data.id;
    this.title = data.title;
    this.dateCreated = data.dateCreated;
    this.thumbnailPath = data.thumbnailPath || null;
    this.photoCount = data.photoCount || 0;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  /**
   * Validate album data
   * @static
   * @param {object} data - Data to validate
   * @returns {object} { valid: boolean, errors: string[] }
   */
  static validate(data) {
    const errors = [];

    if (!validateRequired(data.title)) {
      errors.push('Title is required');
    } else if (!validateLength(data.title, 1, 255)) {
      errors.push('Title must be between 1 and 255 characters');
    }

    if (!validateISODate(data.dateCreated)) {
      errors.push('Date created must be a valid ISO 8601 datetime');
    }

    if (data.photoCount !== undefined && (typeof data.photoCount !== 'number' || data.photoCount < 0)) {
      errors.push('Photo count must be a non-negative number');
    }

    if (
      data.thumbnailPath !== null &&
      data.thumbnailPath !== undefined &&
      !validateLength(data.thumbnailPath, 1, 500)
    ) {
      errors.push('Thumbnail path must be between 1 and 500 characters');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get album as plain object for storage/serialization
   * @returns {object} Plain object representation
   */
  toJSON() {
    return {
      id: this.id,
      title: this.title,
      dateCreated: this.dateCreated,
      thumbnailPath: this.thumbnailPath,
      photoCount: this.photoCount,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Get album display title
   * @returns {string} Display title
   */
  getDisplayTitle() {
    return this.title || formatDate(this.dateCreated, 'MMMM YYYY');
  }

  /**
   * Get month-year for grouping
   * @returns {string} Month-year string (e.g., "2025-11")
   */
  getMonthYear() {
    return getMonthYear(this.dateCreated);
  }

  /**
   * Check if album has photos
   * @returns {boolean} True if album has photos
   */
  hasPhotos() {
    return this.photoCount > 0;
  }

  /**
   * Get album display data
   * @returns {object} Data for display/API response
   */
  toDisplayObject() {
    return {
      id: this.id,
      title: this.getDisplayTitle(),
      dateCreated: this.dateCreated,
      monthYear: this.getMonthYear(),
      thumbnailPath: this.thumbnailPath,
      photoCount: this.photoCount,
      hasPhotos: this.hasPhotos(),
    };
  }

  /**
   * Create album from database row
   * @static
   * @param {object} row - Database row
   * @returns {Album} Album instance
   */
  static fromDatabase(row) {
    return new Album({
      id: row.id,
      title: row.title,
      dateCreated: row.dateCreated,
      thumbnailPath: row.thumbnailPath,
      photoCount: row.photoCount,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  /**
   * Create album from API request
   * @static
   * @param {object} data - Request data
   * @returns {Album} Album instance
   * @throws {AppError} If data is invalid
   */
  static fromRequest(data) {
    const validation = Album.validate(data);
    if (!validation.valid) {
      throw new AppError('INVALID_ALBUM_DATA', validation.errors.join('; '));
    }

    return new Album(data);
  }

  /**
   * Create new album with auto-generated title
   * @static
   * @param {string|Date} [dateCreated] - Album creation date (defaults to now)
   * @param {string} [thumbnailPath] - Optional thumbnail path
   * @returns {Album} New album instance
   */
  static create(dateCreated = new Date().toISOString(), thumbnailPath = null) {
    const title = formatDate(dateCreated, 'MMMM YYYY');

    return new Album({
      title,
      dateCreated,
      thumbnailPath,
      photoCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
}

export default Album;
