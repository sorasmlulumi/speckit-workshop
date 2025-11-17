/**
 * Database Service Layer
 * Handles SQLite connection, initialization, queries, and transactions
 * Uses sql.js for browser-based SQLite support
 */

import initSqlJs from 'sql.js';
import { logger } from './logger.js';
import { AppError } from '../utils/errors.js';

/**
 * Database service singleton
 * Manages SQLite connection, prepared statements, and transactions
 */
class DatabaseService {
  constructor() {
    this.db = null;
    this.SQL = null;
    this.isInitialized = false;
    this.transactionDepth = 0;
  }

  /**
   * Initialize database connection
   * @async
   * @returns {Promise<void>}
   * @throws {AppError} If initialization fails
   */
  async initialize() {
    try {
      if (this.isInitialized) {
        logger.debug('DatabaseService', 'Database already initialized');
        return;
      }

      logger.info('DatabaseService', 'Initializing database connection');

      // Initialize sql.js
      this.SQL = await initSqlJs();

      // Create new database or load from storage
      const storedDb = this.getStoredDatabase();
      if (storedDb) {
        this.db = new this.SQL.Database(storedDb);
        logger.info('DatabaseService', 'Loaded database from storage');
      } else {
        this.db = new this.SQL.Database();
        logger.info('DatabaseService', 'Created new database instance');
      }

      // Create schema
      await this.createSchema();

      this.isInitialized = true;
      logger.info('DatabaseService', 'Database initialized successfully');
    } catch (error) {
      logger.error('DatabaseService', 'Database initialization failed', { error: error.message });
      throw new AppError(
        'DATABASE_CONNECTION_FAILED',
        'Failed to initialize database connection',
        error,
      );
    }
  }

  /**
   * Get stored database from localStorage
   * @private
   * @returns {Uint8Array|null} Database data or null if not stored
   */
  getStoredDatabase() {
    try {
      const stored = localStorage.getItem('photoAlbumDb');
      if (stored) {
        return new Uint8Array(JSON.parse(stored));
      }
    } catch (error) {
      logger.warn('DatabaseService', 'Could not load stored database', { error: error.message });
    }
    return null;
  }

  /**
   * Save database to localStorage
   * @private
   */
  saveDatabase() {
    try {
      if (this.db) {
        const data = this.db.export();
        const stored = Array.from(data);
        localStorage.setItem('photoAlbumDb', JSON.stringify(stored));
      }
    } catch (error) {
      logger.warn('DatabaseService', 'Could not save database', { error: error.message });
    }
  }

  /**
   * Create database schema (tables and indexes)
   * @private
   * @async
   */
  async createSchema() {
    const schemaSql = `
      -- Albums table
      CREATE TABLE IF NOT EXISTS albums (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL UNIQUE,
        dateCreated DATETIME NOT NULL,
        thumbnailPath TEXT,
        photoCount INTEGER NOT NULL DEFAULT 0,
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_albums_dateCreated ON albums(dateCreated);
      CREATE INDEX IF NOT EXISTS idx_albums_title ON albums(title);

      -- Photos table
      CREATE TABLE IF NOT EXISTS photos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        albumId INTEGER NOT NULL,
        filename TEXT NOT NULL,
        filenamePath TEXT NOT NULL,
        thumbnailPath TEXT NOT NULL,
        fileSize INTEGER NOT NULL,
        dimensions TEXT NOT NULL,
        uploadDate DATETIME NOT NULL,
        exifDate DATETIME,
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (albumId) REFERENCES albums(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_photos_albumId ON photos(albumId);
      CREATE INDEX IF NOT EXISTS idx_photos_uploadDate ON photos(uploadDate);

      -- Album Order table for manual sorting
      CREATE TABLE IF NOT EXISTS albumOrder (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        albumId INTEGER NOT NULL UNIQUE,
        sortOrder INTEGER NOT NULL DEFAULT 999999,
        lastModified DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (albumId) REFERENCES albums(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_albumOrder_albumId ON albumOrder(albumId);
      CREATE INDEX IF NOT EXISTS idx_albumOrder_sortOrder ON albumOrder(sortOrder);
    `;

    try {
      this.db.run(schemaSql);
      logger.debug('DatabaseService', 'Schema created/verified');
    } catch (error) {
      logger.error('DatabaseService', 'Schema creation failed', { error: error.message });
      throw new AppError('DATABASE_ERROR', 'Failed to create database schema', error);
    }
  }

  /**
   * Execute a query and return all results
   * @param {string} sql - SQL query with optional ? placeholders
   * @param {Array} [params] - Parameters for prepared statement
   * @returns {Array<object>} Query results
   * @throws {AppError} If query fails
   */
  query(sql, params = []) {
    try {
      const stmt = this.db.prepare(sql);
      stmt.bind(params);

      const results = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.free();

      return results;
    } catch (error) {
      logger.error('DatabaseService', 'Query failed', { sql, error: error.message });
      throw new AppError('DATABASE_ERROR', `Query failed: ${error.message}`, error);
    }
  }

  /**
   * Execute a query that returns a single row
   * @param {string} sql - SQL query
   * @param {Array} [params] - Query parameters
   * @returns {object|null} Single row result or null
   * @throws {AppError} If query fails
   */
  queryOne(sql, params = []) {
    const results = this.query(sql, params);
    return results.length > 0 ? results[0] : null;
  }

  /**
   * Execute a mutation (INSERT, UPDATE, DELETE)
   * @param {string} sql - SQL mutation query
   * @param {Array} [params] - Query parameters
   * @returns {object} Result object with lastID and changes
   * @throws {AppError} If mutation fails
   */
  run(sql, params = []) {
    try {
      const stmt = this.db.prepare(sql);
      stmt.bind(params);
      stmt.step();
      stmt.free();

      // Save changes to storage
      this.saveDatabase();

      return {
        lastID: this.db.getRowsModified(),
        changes: this.db.getRowsModified(),
      };
    } catch (error) {
      logger.error('DatabaseService', 'Mutation failed', { sql, error: error.message });
      throw new AppError('DATABASE_ERROR', `Mutation failed: ${error.message}`, error);
    }
  }

  /**
   * Begin a transaction
   * @returns {void}
   * @throws {AppError} If transaction start fails
   */
  beginTransaction() {
    try {
      if (this.transactionDepth === 0) {
        this.db.run('BEGIN TRANSACTION');
        logger.debug('DatabaseService', 'Transaction started');
      }
      this.transactionDepth += 1;
    } catch (error) {
      logger.error('DatabaseService', 'Transaction start failed', { error: error.message });
      throw new AppError('DATABASE_ERROR', 'Failed to start transaction', error);
    }
  }

  /**
   * Commit a transaction
   * @returns {void}
   * @throws {AppError} If commit fails
   */
  commit() {
    try {
      this.transactionDepth -= 1;
      if (this.transactionDepth === 0) {
        this.db.run('COMMIT');
        this.saveDatabase();
        logger.debug('DatabaseService', 'Transaction committed');
      }
    } catch (error) {
      logger.error('DatabaseService', 'Transaction commit failed', { error: error.message });
      throw new AppError('DATABASE_ERROR', 'Failed to commit transaction', error);
    }
  }

  /**
   * Rollback a transaction
   * @returns {void}
   * @throws {AppError} If rollback fails
   */
  rollback() {
    try {
      this.transactionDepth = 0;
      this.db.run('ROLLBACK');
      logger.debug('DatabaseService', 'Transaction rolled back');
    } catch (error) {
      logger.error('DatabaseService', 'Transaction rollback failed', { error: error.message });
      throw new AppError('DATABASE_ERROR', 'Failed to rollback transaction', error);
    }
  }

  /**
   * Execute a function within a transaction
   * @async
   * @param {Function} fn - Function to execute
   * @returns {Promise<*>} Function result
   * @throws {AppError} If transaction fails
   */
  async transaction(fn) {
    try {
      this.beginTransaction();
      const result = await fn();
      this.commit();
      return result;
    } catch (error) {
      this.rollback();
      logger.error('DatabaseService', 'Transaction failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Get all albums with order information
   * @returns {Array<object>} All albums
   */
  getAllAlbums() {
    const sql = `
      SELECT a.* FROM albums a
      LEFT JOIN albumOrder ao ON a.id = ao.albumId
      ORDER BY COALESCE(ao.sortOrder, a.dateCreated) ASC, a.dateCreated DESC
    `;
    return this.query(sql);
  }

  /**
   * Get photos for an album
   * @param {number} albumId - Album ID
   * @returns {Array<object>} Photos in album
   */
  getPhotosForAlbum(albumId) {
    const sql = 'SELECT * FROM photos WHERE albumId = ? ORDER BY uploadDate ASC';
    return this.query(sql, [albumId]);
  }

  /**
   * Delete all data (for testing/reset)
   * @returns {void}
   */
  clear() {
    try {
      this.db.run('DELETE FROM photos');
      this.db.run('DELETE FROM albumOrder');
      this.db.run('DELETE FROM albums');
      this.saveDatabase();
      logger.info('DatabaseService', 'Database cleared');
    } catch (error) {
      logger.error('DatabaseService', 'Failed to clear database', { error: error.message });
      throw new AppError('DATABASE_ERROR', 'Failed to clear database', error);
    }
  }

  /**
   * Get database statistics
   * @returns {object} Database statistics
   */
  getStats() {
    const stats = {
      albums: this.queryOne('SELECT COUNT(*) as count FROM albums')?.count || 0,
      photos: this.queryOne('SELECT COUNT(*) as count FROM photos')?.count || 0,
      albumOrders: this.queryOne('SELECT COUNT(*) as count FROM albumOrder')?.count || 0,
    };
    return stats;
  }
}

// Export singleton instance
export const database = new DatabaseService();
export default database;
