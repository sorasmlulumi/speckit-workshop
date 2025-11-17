/**
 * Tests for Album model
 * Test-Driven Development: Tests written before implementation
 */

import { describe, it, expect } from 'vitest';
import Album from '@/models/Album.js';

describe('Album Model', () => {
  describe('constructor', () => {
    it('should create an album with all properties', () => {
      const data = {
        id: 1,
        title: 'November 2025',
        dateCreated: '2025-11-01T00:00:00Z',
        thumbnailPath: '/thumbs/album1.jpg',
        photoCount: 5,
        createdAt: '2025-11-17T10:00:00Z',
        updatedAt: '2025-11-17T10:00:00Z',
      };

      const album = new Album(data);

      expect(album.id).toBe(1);
      expect(album.title).toBe('November 2025');
      expect(album.photoCount).toBe(5);
      expect(album.thumbnailPath).toBe('/thumbs/album1.jpg');
    });

    it('should have default values for optional properties', () => {
      const album = new Album({
        title: 'Test Album',
        dateCreated: '2025-11-01T00:00:00Z',
      });

      expect(album.thumbnailPath).toBeNull();
      expect(album.photoCount).toBe(0);
    });
  });

  describe('validate', () => {
    it('should accept valid album data', () => {
      const data = {
        title: 'November 2025',
        dateCreated: '2025-11-01T00:00:00Z',
        photoCount: 5,
      };

      const result = Album.validate(data);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject missing title', () => {
      const data = {
        dateCreated: '2025-11-01T00:00:00Z',
      };

      const result = Album.validate(data);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Title is required');
    });

    it('should reject invalid date', () => {
      const data = {
        title: 'Test',
        dateCreated: 'invalid-date',
      };

      const result = Album.validate(data);

      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('date');
    });

    it('should reject negative photo count', () => {
      const data = {
        title: 'Test',
        dateCreated: '2025-11-01T00:00:00Z',
        photoCount: -1,
      };

      const result = Album.validate(data);

      expect(result.valid).toBe(false);
    });
  });

  describe('toJSON', () => {
    it('should return plain object representation', () => {
      const album = new Album({
        id: 1,
        title: 'Test',
        dateCreated: '2025-11-01T00:00:00Z',
        photoCount: 3,
      });

      const json = album.toJSON();

      expect(json).toEqual({
        id: 1,
        title: 'Test',
        dateCreated: '2025-11-01T00:00:00Z',
        thumbnailPath: null,
        photoCount: 3,
        createdAt: undefined,
        updatedAt: undefined,
      });
    });
  });

  describe('getDisplayTitle', () => {
    it('should return title if available', () => {
      const album = new Album({
        title: 'November 2025',
        dateCreated: '2025-11-01T00:00:00Z',
      });

      expect(album.getDisplayTitle()).toBe('November 2025');
    });

    it('should format date if title is missing', () => {
      const album = new Album({
        title: '',
        dateCreated: '2025-11-01T00:00:00Z',
      });

      expect(album.getDisplayTitle()).toContain('2025');
    });
  });

  describe('hasPhotos', () => {
    it('should return true if photoCount > 0', () => {
      const album = new Album({
        title: 'Test',
        dateCreated: '2025-11-01T00:00:00Z',
        photoCount: 5,
      });

      expect(album.hasPhotos()).toBe(true);
    });

    it('should return false if photoCount is 0', () => {
      const album = new Album({
        title: 'Test',
        dateCreated: '2025-11-01T00:00:00Z',
        photoCount: 0,
      });

      expect(album.hasPhotos()).toBe(false);
    });
  });

  describe('fromRequest', () => {
    it('should create album from valid request data', () => {
      const data = {
        title: 'Test Album',
        dateCreated: '2025-11-01T00:00:00Z',
      };

      const album = Album.fromRequest(data);

      expect(album.title).toBe('Test Album');
      expect(album.dateCreated).toBe('2025-11-01T00:00:00Z');
    });

    it('should throw error for invalid data', () => {
      const data = {
        dateCreated: 'invalid',
      };

      expect(() => Album.fromRequest(data)).toThrow();
    });
  });

  describe('create', () => {
    it('should create album with auto-generated title', () => {
      const album = Album.create('2025-11-01T00:00:00Z');

      expect(album.title).toContain('November');
      expect(album.photoCount).toBe(0);
    });

    it('should set timestamps', () => {
      const album = Album.create();

      expect(album.createdAt).toBeDefined();
      expect(album.updatedAt).toBeDefined();
    });
  });

  describe('getMonthYear', () => {
    it('should return month-year string', () => {
      const album = new Album({
        title: 'Test',
        dateCreated: '2025-11-01T00:00:00Z',
      });

      expect(album.getMonthYear()).toBe('2025-11');
    });
  });
});
