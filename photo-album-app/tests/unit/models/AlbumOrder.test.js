/**
 * Tests for AlbumOrder model
 * Test-Driven Development: Tests written before implementation
 */

import { describe, it, expect } from 'vitest';
import AlbumOrder from '@/models/AlbumOrder.js';

describe('AlbumOrder Model', () => {
  describe('constructor', () => {
    it('should create an album order with all properties', () => {
      const data = {
        id: 1,
        albumId: 1,
        sortOrder: 1,
        createdAt: '2025-11-17T10:00:00Z',
        updatedAt: '2025-11-17T10:00:00Z',
      };

      const order = new AlbumOrder(data);

      expect(order.id).toBe(1);
      expect(order.albumId).toBe(1);
      expect(order.sortOrder).toBe(1);
    });

    it('should have default sort order of 999999', () => {
      const order = new AlbumOrder({
        albumId: 1,
      });

      expect(order.sortOrder).toBe(999999);
    });
  });

  describe('validate', () => {
    it('should accept valid album order data', () => {
      const data = {
        albumId: 1,
        sortOrder: 5,
      };

      const result = AlbumOrder.validate(data);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should accept valid data with default sort order', () => {
      const data = {
        albumId: 1,
      };

      const result = AlbumOrder.validate(data);

      expect(result.valid).toBe(true);
    });

    it('should reject missing albumId', () => {
      const data = {
        sortOrder: 5,
      };

      const result = AlbumOrder.validate(data);

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('albumId'))).toBe(true);
    });

    it('should reject invalid albumId type', () => {
      const data = {
        albumId: 'not-a-number',
        sortOrder: 5,
      };

      const result = AlbumOrder.validate(data);

      expect(result.valid).toBe(false);
    });

    it('should reject negative albumId', () => {
      const data = {
        albumId: -1,
        sortOrder: 5,
      };

      const result = AlbumOrder.validate(data);

      expect(result.valid).toBe(false);
    });

    it('should reject negative sort order', () => {
      const data = {
        albumId: 1,
        sortOrder: -1,
      };

      const result = AlbumOrder.validate(data);

      expect(result.valid).toBe(false);
    });

    it('should accept zero as valid sort order', () => {
      const data = {
        albumId: 1,
        sortOrder: 0,
      };

      const result = AlbumOrder.validate(data);

      expect(result.valid).toBe(true);
    });
  });

  describe('hasCustomOrder', () => {
    it('should return false for default sort order', () => {
      const order = new AlbumOrder({
        albumId: 1,
        sortOrder: 999999,
      });

      expect(order.hasCustomOrder()).toBe(false);
    });

    it('should return true for custom sort order', () => {
      const order = new AlbumOrder({
        albumId: 1,
        sortOrder: 5,
      });

      expect(order.hasCustomOrder()).toBe(true);
    });

    it('should return true for sort order 0', () => {
      const order = new AlbumOrder({
        albumId: 1,
        sortOrder: 0,
      });

      expect(order.hasCustomOrder()).toBe(true);
    });

    it('should return true for any order less than 999999', () => {
      const order = new AlbumOrder({
        albumId: 1,
        sortOrder: 999998,
      });

      expect(order.hasCustomOrder()).toBe(true);
    });
  });

  describe('reset', () => {
    it('should reset sort order to default', () => {
      const order = new AlbumOrder({
        albumId: 1,
        sortOrder: 5,
      });

      order.reset();

      expect(order.sortOrder).toBe(999999);
      expect(order.hasCustomOrder()).toBe(false);
    });

    it('should update updatedAt timestamp', () => {
      const order = new AlbumOrder({
        albumId: 1,
        sortOrder: 5,
        updatedAt: '2025-11-01T10:00:00Z',
      });

      const beforeReset = order.updatedAt;
      order.reset();

      expect(order.updatedAt).not.toBe(beforeReset);
    });
  });

  describe('toJSON', () => {
    it('should return plain object representation', () => {
      const order = new AlbumOrder({
        id: 1,
        albumId: 1,
        sortOrder: 5,
        createdAt: '2025-11-17T10:00:00Z',
        updatedAt: '2025-11-17T10:00:00Z',
      });

      const json = order.toJSON();

      expect(json).toEqual({
        id: 1,
        albumId: 1,
        sortOrder: 5,
        createdAt: '2025-11-17T10:00:00Z',
        updatedAt: '2025-11-17T10:00:00Z',
      });
    });
  });

  describe('fromRequest', () => {
    it('should create album order from valid request data', () => {
      const data = {
        albumId: 1,
        sortOrder: 5,
      };

      const order = AlbumOrder.fromRequest(data);

      expect(order.albumId).toBe(1);
      expect(order.sortOrder).toBe(5);
    });

    it('should accept request data without sortOrder', () => {
      const data = {
        albumId: 1,
      };

      const order = AlbumOrder.fromRequest(data);

      expect(order.sortOrder).toBe(999999);
    });

    it('should throw error for invalid data', () => {
      const data = {
        albumId: 'invalid',
      };

      expect(() => AlbumOrder.fromRequest(data)).toThrow();
    });
  });

  describe('create', () => {
    it('should create album order with timestamps', () => {
      const order = AlbumOrder.create(1, 5);

      expect(order.albumId).toBe(1);
      expect(order.sortOrder).toBe(5);
      expect(order.createdAt).toBeDefined();
      expect(order.updatedAt).toBeDefined();
    });

    it('should create album order with default sort order if not provided', () => {
      const order = AlbumOrder.create(1);

      expect(order.albumId).toBe(1);
      expect(order.sortOrder).toBe(999999);
    });
  });

  describe('fromDatabase', () => {
    it('should create album order from database row', () => {
      const row = {
        id: 1,
        albumId: 1,
        sortOrder: 5,
        createdAt: '2025-11-17T10:00:00Z',
        updatedAt: '2025-11-17T10:00:00Z',
      };

      const order = AlbumOrder.fromDatabase(row);

      expect(order.id).toBe(1);
      expect(order.albumId).toBe(1);
      expect(order.sortOrder).toBe(5);
    });
  });
});
