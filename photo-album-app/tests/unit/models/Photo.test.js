/**
 * Tests for Photo model
 * Test-Driven Development: Tests written before implementation
 */

import { describe, it, expect } from 'vitest';
import Photo from '@/models/Photo.js';

describe('Photo Model', () => {
  describe('constructor', () => {
    it('should create a photo with all properties', () => {
      const data = {
        id: 1,
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        dimensions: { width: 1920, height: 1080 },
        fileSize: 2097152,
        uploadedAt: '2025-11-17T10:00:00Z',
        description: 'Test photo',
        tags: ['nature', 'landscape'],
        exifDate: '2025-11-15T14:30:00Z',
        createdAt: '2025-11-17T10:00:00Z',
        updatedAt: '2025-11-17T10:00:00Z',
      };

      const photo = new Photo(data);

      expect(photo.id).toBe(1);
      expect(photo.filename).toBe('photo.jpg');
      expect(photo.dimensions.width).toBe(1920);
      expect(photo.fileSize).toBe(2097152);
    });

    it('should parse string dimensions as JSON', () => {
      const data = {
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        dimensions: '{"width":1920,"height":1080}',
        fileSize: 2097152,
        uploadedAt: '2025-11-17T10:00:00Z',
      };

      const photo = new Photo(data);

      expect(photo.dimensions.width).toBe(1920);
      expect(photo.dimensions.height).toBe(1080);
    });

    it('should have default values for optional fields', () => {
      const photo = new Photo({
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        fileSize: 1024,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      expect(photo.description).toBe('');
      expect(photo.tags).toEqual([]);
      expect(photo.exifDate).toBeNull();
    });
  });

  describe('validate', () => {
    const validData = {
      albumId: 1,
      filename: 'photo.jpg',
      path: '/photos/photo.jpg',
      dimensions: { width: 1920, height: 1080 },
      fileSize: 2097152,
      uploadedAt: '2025-11-17T10:00:00Z',
    };

    it('should accept valid photo data', () => {
      const result = Photo.validate(validData);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject missing albumId', () => {
      const data = { ...validData, albumId: undefined };
      const result = Photo.validate(data);

      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('albumId'))).toBe(true);
    });

    it('should reject missing filename', () => {
      const data = { ...validData, filename: undefined };
      const result = Photo.validate(data);

      expect(result.valid).toBe(false);
    });

    it('should reject invalid dimensions', () => {
      const data = { ...validData, dimensions: { width: -1, height: 1080 } };
      const result = Photo.validate(data);

      expect(result.valid).toBe(false);
    });

    it('should reject negative file size', () => {
      const data = { ...validData, fileSize: -100 };
      const result = Photo.validate(data);

      expect(result.valid).toBe(false);
    });

    it('should reject invalid upload date', () => {
      const data = { ...validData, uploadedAt: 'not-a-date' };
      const result = Photo.validate(data);

      expect(result.valid).toBe(false);
    });

    it('should accept tags as array of strings', () => {
      const data = { ...validData, tags: ['tag1', 'tag2'] };
      const result = Photo.validate(data);

      expect(result.valid).toBe(true);
    });
  });

  describe('getFileSizeFormatted', () => {
    it('should format bytes', () => {
      const photo = new Photo({
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        fileSize: 512,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      expect(photo.getFileSizeFormatted()).toBe('512 B');
    });

    it('should format kilobytes', () => {
      const photo = new Photo({
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        fileSize: 2048,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      expect(photo.getFileSizeFormatted()).toContain('KB');
    });

    it('should format megabytes', () => {
      const photo = new Photo({
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        fileSize: 2097152,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      expect(photo.getFileSizeFormatted()).toContain('MB');
    });

    it('should format gigabytes', () => {
      const photo = new Photo({
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        fileSize: 2147483648,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      expect(photo.getFileSizeFormatted()).toContain('GB');
    });
  });

  describe('getAspectRatio', () => {
    it('should calculate aspect ratio correctly', () => {
      const photo = new Photo({
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        dimensions: { width: 1920, height: 1080 },
        fileSize: 2097152,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      expect(photo.getAspectRatio()).toBeCloseTo(16 / 9, 2);
    });

    it('should handle square dimensions', () => {
      const photo = new Photo({
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        dimensions: { width: 1000, height: 1000 },
        fileSize: 2097152,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      expect(photo.getAspectRatio()).toBe(1);
    });
  });

  describe('isPortrait', () => {
    it('should return true for portrait orientation', () => {
      const photo = new Photo({
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        dimensions: { width: 1080, height: 1920 },
        fileSize: 2097152,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      expect(photo.isPortrait()).toBe(true);
    });

    it('should return false for landscape orientation', () => {
      const photo = new Photo({
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        dimensions: { width: 1920, height: 1080 },
        fileSize: 2097152,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      expect(photo.isPortrait()).toBe(false);
    });

    it('should return false for square dimensions', () => {
      const photo = new Photo({
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        dimensions: { width: 1000, height: 1000 },
        fileSize: 2097152,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      expect(photo.isPortrait()).toBe(false);
    });
  });

  describe('isLandscape', () => {
    it('should return true for landscape orientation', () => {
      const photo = new Photo({
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        dimensions: { width: 1920, height: 1080 },
        fileSize: 2097152,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      expect(photo.isLandscape()).toBe(true);
    });

    it('should return false for portrait orientation', () => {
      const photo = new Photo({
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        dimensions: { width: 1080, height: 1920 },
        fileSize: 2097152,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      expect(photo.isLandscape()).toBe(false);
    });
  });

  describe('toJSON', () => {
    it('should return plain object representation', () => {
      const photo = new Photo({
        id: 1,
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        dimensions: { width: 1920, height: 1080 },
        fileSize: 2097152,
        uploadedAt: '2025-11-17T10:00:00Z',
      });

      const json = photo.toJSON();

      expect(json.id).toBe(1);
      expect(json.filename).toBe('photo.jpg');
      expect(typeof json.dimensions).toBe('string');
    });
  });

  describe('fromRequest', () => {
    it('should create photo from valid request data', () => {
      const data = {
        albumId: 1,
        filename: 'photo.jpg',
        path: '/photos/photo.jpg',
        dimensions: { width: 1920, height: 1080 },
        fileSize: 2097152,
        uploadedAt: '2025-11-17T10:00:00Z',
      };

      const photo = Photo.fromRequest(data);

      expect(photo.filename).toBe('photo.jpg');
      expect(photo.albumId).toBe(1);
    });

    it('should throw error for invalid data', () => {
      const data = {
        albumId: 1,
        fileSize: -1,
      };

      expect(() => Photo.fromRequest(data)).toThrow();
    });
  });

  describe('create', () => {
    it('should create photo with valid data and timestamps', () => {
      const photo = Photo.create(1, 'photo.jpg', '/photos/photo.jpg', {
        width: 1920,
        height: 1080,
      }, 2097152);

      expect(photo.albumId).toBe(1);
      expect(photo.filename).toBe('photo.jpg');
      expect(photo.createdAt).toBeDefined();
      expect(photo.updatedAt).toBeDefined();
    });
  });
});
