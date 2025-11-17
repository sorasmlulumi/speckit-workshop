/**
 * Album Order Data Model
 * Tracks manual album reordering, overriding date-based sort
 */

import { validateRequired, validateNonNegativeNumber } from '../utils/validation.js';
import { AppError } from '../utils/errors.js';

/**
 * AlbumOrder class for album sort order tracking
 */
export class AlbumOrder {
  /**
   * Create an album order instance
   * @param {object} data - Album order data
   * @param {number} [data.id] - Order record ID
   * @param {number} data.albumId - Album ID
   * @param {number} [data.sortOrder] - Sort position (higher = later, default 999999)
   * @param {string} [data.createdAt] - Record creation timestamp
   * @param {string} [data.updatedAt] - Record update timestamp
   */
  constructor(data = {}) {
    this.id = data.id;
    this.albumId = data.albumId;
    this.sortOrder = data.sortOrder !== undefined ? data.sortOrder : 999999;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  /**
   * Validate album order data
   * @static
   * @param {object} data - Data to validate
   * @returns {object} { valid: boolean, errors: string[] }
   */
  static validate(data) {
    const errors = [];

    if (!validateRequired(data.albumId) || typeof data.albumId !== 'number' || data.albumId < 1) {
      errors.push('Album ID is required and must be a positive number');
    }

    // sortOrder is optional, but if provided must be non-negative
    if (data.sortOrder !== undefined && !validateNonNegativeNumber(data.sortOrder)) {
      errors.push('Sort order must be a non-negative number');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get album order as plain object
   * @returns {object} Plain object representation
   */
  toJSON() {
    return {
      id: this.id,
      albumId: this.albumId,
      sortOrder: this.sortOrder,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Check if album has custom sort order
   * @returns {boolean} True if sortOrder is not the default value
   */
  hasCustomOrder() {
    return this.sortOrder !== 999999;
  }

  /**
   * Reset to default sort order
   * @returns {void}
   */
  reset() {
    this.sortOrder = 999999;
    this.updatedAt = new Date().toISOString();
  }

  /**
   * Create album order from database row
   * @static
   * @param {object} row - Database row
   * @returns {AlbumOrder} AlbumOrder instance
   */
  static fromDatabase(row) {
    return new AlbumOrder({
      id: row.id,
      albumId: row.albumId,
      sortOrder: row.sortOrder,
      lastModified: row.lastModified,
    });
  }

  /**
   * Create album order from API request
   * @static
   * @param {object} data - Request data
   * @returns {AlbumOrder} AlbumOrder instance
   * @throws {AppError} If data is invalid
   */
  static fromRequest(data) {
    const validation = AlbumOrder.validate(data);
    if (!validation.valid) {
      throw new AppError('INVALID_ORDER_DATA', validation.errors.join('; '));
    }

    return new AlbumOrder(data);
  }

  /**
   * Create new album order instance
   * @static
   * @param {number} albumId - Album ID
   * @param {number} [sortOrder] - Initial sort order
   * @returns {AlbumOrder} New AlbumOrder instance
   */
  static create(albumId, sortOrder = 999999) {
    return new AlbumOrder({
      albumId,
      sortOrder,
      lastModified: new Date().toISOString(),
    });
  }
}

export default AlbumOrder;
