/**
 * Photo Data Model
 * Represents a photograph with metadata
 */

import {
  validateRequired,
  validateLength,
  validatePositiveNumber,
  validateISODate,
} from '../utils/validation.js';
import { AppError } from '../utils/errors.js';

/**
 * Photo class for photo data
 */
export class Photo {
  /**
   * Create a photo instance
   * @param {object} data - Photo data
   * @param {number} [data.id] - Photo ID (undefined for new photos)
   * @param {number} data.albumId - Parent album ID
   * @param {string} data.filename - Original filename
   * @param {string} data.filenamePath - Path to original file
   * @param {string} data.thumbnailPath - Path to thumbnail
   * @param {number} data.fileSize - File size in bytes
   * @param {string|object} data.dimensions - Dimensions JSON (width, height)
   * @param {string|Date} data.uploadDate - When photo was uploaded
   * @param {string|Date} [data.exifDate] - Optional EXIF capture date
   * @param {string} [data.createdAt] - Record creation timestamp
   * @param {string} [data.updatedAt] - Record update timestamp
   */
  constructor(data = {}) {
    this.id = data.id;
    this.albumId = data.albumId;
    this.filename = data.filename;
    this.filenamePath = data.filenamePath || '';
    this.thumbnailPath = data.thumbnailPath || '';
    this.fileSize = data.fileSize;
    this.dimensions = typeof data.dimensions === 'string' ? JSON.parse(data.dimensions) : data.dimensions;
    this.uploadDate = data.uploadDate;
    this.exifDate = data.exifDate || null;
    this.description = data.description || '';
    this.tags = data.tags || [];
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  /**
   * Validate album ID field
   * @static
   * @param {*} albumId - Album ID to check
   * @returns {string|null} Error message or null
   */
  static validateAlbumId(albumId) {
    if (!validateRequired(albumId) || typeof albumId !== 'number') {
      return 'Album ID is required and must be a number';
    }
    return null;
  }

  /**
   * Validate filename field
   * @static
   * @param {*} filename - Filename to check
   * @returns {string|null} Error message or null
   */
  static validateFilename(filename) {
    if (!validateRequired(filename)) {
      return 'Filename is required';
    }
    if (!validateLength(filename, 1, 255)) {
      return 'Filename must be between 1 and 255 characters';
    }
    return null;
  }

  /**
   * Validate file paths
   * @static
   * @param {string} filenamePath - File path
   * @param {string} thumbnailPath - Thumbnail path
   * @returns {string[]} Array of error messages
   */
  static validateFilePaths(filenamePath, thumbnailPath) {
    const errors = [];
    if (!validateRequired(filenamePath)) {
      errors.push('File path is required');
    } else if (!validateLength(filenamePath, 1, 500)) {
      errors.push('File path must be between 1 and 500 characters');
    }
    if (!validateRequired(thumbnailPath)) {
      errors.push('Thumbnail path is required');
    } else if (!validateLength(thumbnailPath, 1, 500)) {
      errors.push('Thumbnail path must be between 1 and 500 characters');
    }
    return errors;
  }

  /**
   * Validate dimensions object
   * @static
   * @param {*} dimensions - Dimensions to check
   * @returns {string|null} Error message or null
   */
  static validateDimensions(dimensions) {
    if (!dimensions) {
      return 'Dimensions are required';
    }
    const dims = typeof dimensions === 'string' ? JSON.parse(dimensions) : dimensions;
    if (!validatePositiveNumber(dims.width) || !validatePositiveNumber(dims.height)) {
      return 'Dimensions must have positive width and height';
    }
    return null;
  }

  /**
   * Validate photo data
   * @static
   * @param {object} data - Data to validate
   * @returns {object} { valid: boolean, errors: string[] }
   */
  static validate(data) {
    const errors = [];

    const albumIdErr = this.validateAlbumId(data.albumId);
    if (albumIdErr) {
      errors.push(albumIdErr);
    }

    const filenameErr = this.validateFilename(data.filename);
    if (filenameErr) {
      errors.push(filenameErr);
    }

    errors.push(...this.validateFilePaths(data.filenamePath, data.thumbnailPath));

    if (!validatePositiveNumber(data.fileSize)) {
      errors.push('File size must be a positive number');
    }

    const dimsErr = this.validateDimensions(data.dimensions);
    if (dimsErr) {
      errors.push(dimsErr);
    }

    if (!validateISODate(data.uploadDate)) {
      errors.push('Upload date must be a valid ISO 8601 datetime');
    }

    if (data.exifDate && !validateISODate(data.exifDate)) {
      errors.push('EXIF date must be a valid ISO 8601 datetime');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get photo as plain object for storage/serialization
   * @returns {object} Plain object representation
   */
  toJSON() {
    return {
      id: this.id,
      albumId: this.albumId,
      filename: this.filename,
      filenamePath: this.filenamePath,
      thumbnailPath: this.thumbnailPath,
      fileSize: this.fileSize,
      dimensions: JSON.stringify(this.dimensions),
      uploadDate: this.uploadDate,
      exifDate: this.exifDate,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Get photo display data
   * @returns {object} Data for display/API response
   */
  toDisplayObject() {
    return {
      id: this.id,
      albumId: this.albumId,
      filename: this.filename,
      thumbnailPath: this.thumbnailPath,
      dimensions: this.dimensions,
      uploadDate: this.uploadDate,
    };
  }

  /**
   * Get file size in human-readable format
   * @returns {string} Formatted file size (e.g., "2.5 MB")
   */
  getFileSizeFormatted() {
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = this.fileSize;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex += 1;
    }

    return `${size.toFixed(2)} ${units[unitIndex]}`;
  }

  /**
   * Get aspect ratio (width/height)
   * @returns {number} Aspect ratio
   */
  getAspectRatio() {
    if (!this.dimensions || !this.dimensions.width || !this.dimensions.height) {
      return 1;
    }
    return this.dimensions.width / this.dimensions.height;
  }

  /**
   * Check if photo is portrait orientation
   * @returns {boolean} True if height > width
   */
  isPortrait() {
    return this.getAspectRatio() < 1;
  }

  /**
   * Check if photo is landscape orientation
   * @returns {boolean} True if width > height
   */
  isLandscape() {
    return this.getAspectRatio() > 1;
  }

  /**
   * Create photo from database row
   * @static
   * @param {object} row - Database row
   * @returns {Photo} Photo instance
   */
  static fromDatabase(row) {
    return new Photo({
      id: row.id,
      albumId: row.albumId,
      filename: row.filename,
      filenamePath: row.filenamePath,
      thumbnailPath: row.thumbnailPath,
      fileSize: row.fileSize,
      dimensions: row.dimensions,
      uploadDate: row.uploadDate,
      exifDate: row.exifDate,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  /**
   * Create photo from API request
   * @static
   * @param {object} data - Request data
   * @returns {Photo} Photo instance
   * @throws {AppError} If data is invalid
   */
  static fromRequest(data) {
    const validation = Photo.validate(data);
    if (!validation.valid) {
      throw new AppError('INVALID_PHOTO_DATA', validation.errors.join('; '));
    }

    return new Photo(data);
  }

  /**
   * Create new photo instance
   * @static
   * @param {number} albumId - Parent album ID
   * @param {object} fileData - File metadata
   * @returns {Photo} New photo instance
   */
  static create(albumId, fileData) {
    return new Photo({
      albumId,
      filename: fileData.filename,
      filenamePath: fileData.filenamePath,
      thumbnailPath: fileData.thumbnailPath,
      fileSize: fileData.fileSize,
      dimensions: fileData.dimensions,
      uploadDate: new Date().toISOString(),
      exifDate: fileData.exifDate || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
}

export default Photo;
