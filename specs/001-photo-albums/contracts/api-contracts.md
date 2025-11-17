# API Contracts: Photo Album Application

**Date**: 2025-11-17  
**Feature**: Photo Album Organization & Management  
**Branch**: `001-photo-albums`

## Overview

This document defines the internal API contracts between frontend components and backend services. All APIs are JavaScript function calls (not HTTP endpoints) since this is a single-page application with local SQLite database.

---

## Album Service API

### `albumService.getAll(options?: { offset?: number, limit?: number })`

**Purpose**: Retrieve all albums with custom sort order applied

**Parameters**:
```javascript
{
  offset: number,    // Default: 0 - pagination start
  limit: number      // Default: 20 - items per page
}
```

**Returns**: 
```javascript
Promise<{
  albums: Album[],
  total: number,
  hasMore: boolean
}>
```

**Album Object**:
```javascript
{
  id: number,
  title: string,           // e.g., "November 2025"
  dateCreated: string,     // ISO 8601
  thumbnailPath: string,   // File path or null
  photoCount: number,
  createdAt: string,
  updatedAt: string
}
```

**Behavior**:
- Orders albums by manual sortOrder first, then by dateCreated DESC
- Supports pagination for large album collections
- Includes denormalized photoCount for performance

**Error Handling**:
```javascript
throws: {
  type: 'DATABASE_ERROR',
  message: 'Failed to fetch albums',
  code: 'ALBUM_LIST_FAILED'
}
```

---

### `albumService.getById(albumId: number)`

**Purpose**: Retrieve single album with full metadata

**Parameters**:
```javascript
albumId: number  // Album ID
```

**Returns**:
```javascript
Promise<Album | null>
```

**Behavior**:
- Returns null if album doesn't exist
- Throws error only on database failures (not on missing album)

**Error Handling**:
```javascript
throws: {
  type: 'DATABASE_ERROR',
  message: 'Failed to fetch album',
  code: 'ALBUM_FETCH_FAILED'
}
```

---

### `albumService.create(data: AlbumInput): Promise<Album>`

**Purpose**: Create new album (called during import phase, not in MVP UI)

**Parameters**:
```javascript
{
  title?: string,       // Optional - auto-generated if not provided
  dateCreated: string,  // ISO 8601 datetime
  thumbnailPath?: string
}
```

**Returns**:
```javascript
Promise<Album>  // Created album with generated ID
```

**Validation**:
- `dateCreated` must be valid ISO 8601
- If `title` provided, must be unique

**Behavior**:
- Auto-generates title from dateCreated if not provided: `formatDate(dateCreated, 'MMMM YYYY')`
- Creates corresponding AlbumOrder entry with default sort order
- Sets photoCount to 0

**Error Handling**:
```javascript
throws: {
  type: 'VALIDATION_ERROR',
  message: 'Album title must be unique',
  code: 'ALBUM_DUPLICATE_TITLE'
} | {
  type: 'DATABASE_ERROR',
  message: 'Failed to create album',
  code: 'ALBUM_CREATE_FAILED'
}
```

---

### `albumService.updateOrder(reorder: ReorderOperation[]): Promise<void>`

**Purpose**: Persist album reordering from drag-and-drop

**Parameters**:
```javascript
[
  {
    albumId: number,
    newPosition: number  // 0-indexed position in final order
  },
  ...
]
```

**Behavior**:
- Updates all affected AlbumOrder records atomically
- Converts positions to sortOrder values (0 = first, 100 = last, etc.)
- Updates lastModified timestamps
- If operation fails, all changes are rolled back

**Error Handling**:
```javascript
throws: {
  type: 'VALIDATION_ERROR',
  message: 'Invalid album ID',
  code: 'ALBUM_NOT_FOUND'
} | {
  type: 'DATABASE_ERROR',
  message: 'Failed to update album order',
  code: 'ALBUM_ORDER_UPDATE_FAILED'
}
```

**Transaction**: Yes - all or nothing

---

## Photo Service API

### `photoService.getByAlbumId(albumId: number, options?: { offset?: number, limit?: number }): Promise<Photo[]>`

**Purpose**: Retrieve all photos in album

**Parameters**:
```javascript
albumId: number,
{
  offset?: number,  // Default: 0
  limit?: number    // Default: 100
}
```

**Returns**:
```javascript
Promise<{
  photos: Photo[],
  total: number
}>
```

**Photo Object**:
```javascript
{
  id: number,
  albumId: number,
  filename: string,
  filenamePath: string,
  thumbnailPath: string,
  fileSize: number,
  dimensions: {
    width: number,
    height: number
  },
  uploadDate: string,  // ISO 8601
  exifDate?: string,   // ISO 8601 or null
  createdAt: string,
  updatedAt: string
}
```

**Behavior**:
- Orders photos by uploadDate ASC (oldest first)
- Supports pagination
- Lazy-loads thumbnails separately from metadata

**Error Handling**:
```javascript
throws: {
  type: 'VALIDATION_ERROR',
  message: 'Album not found',
  code: 'ALBUM_NOT_FOUND'
} | {
  type: 'DATABASE_ERROR',
  message: 'Failed to fetch photos',
  code: 'PHOTO_LIST_FAILED'
}
```

---

### `photoService.getThumbnail(photoId: number): Promise<string>`

**Purpose**: Get thumbnail image path for lazy loading

**Parameters**:
```javascript
photoId: number
```

**Returns**:
```javascript
Promise<string>  // File path to thumbnail
```

**Behavior**:
- Returns path to pre-generated thumbnail
- Caller handles image loading and error states
- Separates metadata fetch from image loading for performance

**Error Handling**:
```javascript
throws: {
  type: 'NOT_FOUND',
  message: 'Photo not found',
  code: 'PHOTO_NOT_FOUND'
}
```

---

### `photoService.add(albumId: number, photoData: PhotoInput): Promise<Photo>`

**Purpose**: Add photo to album (called during import, not in MVP UI)

**Parameters**:
```javascript
albumId: number,
{
  filename: string,
  filenamePath: string,
  thumbnailPath: string,
  fileSize: number,
  dimensions: {
    width: number,
    height: number
  },
  uploadDate: string,     // ISO 8601
  exifDate?: string       // ISO 8601 or null
}
```

**Returns**:
```javascript
Promise<Photo>  // Created photo with ID
```

**Validation**:
- `albumId` must reference existing album
- `filenamePath` and `thumbnailPath` must be valid paths
- `fileSize` must be positive
- `dimensions` width/height must be positive

**Behavior**:
- Creates photo record
- Updates album.photoCount
- Updates album.thumbnailPath if first photo

**Error Handling**:
```javascript
throws: {
  type: 'VALIDATION_ERROR',
  message: 'Album not found',
  code: 'ALBUM_NOT_FOUND'
} | {
  type: 'DATABASE_ERROR',
  message: 'Failed to add photo',
  code: 'PHOTO_ADD_FAILED'
}
```

---

## UI Component API

### AlbumGrid Component

**Props**:
```javascript
{
  albums: Album[],
  isLoading: boolean,
  onAlbumClick: (albumId: number) => void,
  onReorder: (fromIndex: number, toIndex: number) => void,
  onLoadMore?: () => void,
  error?: Error | null
}
```

**Events**:
- `onAlbumClick(albumId)`: User clicked album card (navigate to detail)
- `onReorder(fromIndex, toIndex)`: User dropped album to new position
- `onLoadMore()`: User scrolled to bottom (pagination)

**Emits**:
```javascript
{
  type: 'album:click' | 'album:reorder' | 'scroll:bottom',
  payload: { ... }
}
```

---

### PhotoGrid Component

**Props**:
```javascript
{
  photos: Photo[],
  isLoading: boolean,
  onPhotoClick?: (photoId: number) => void,
  virtualScrolling?: boolean,  // Default: true for 50+ photos
  error?: Error | null
}
```

**Events**:
- `onPhotoClick(photoId)`: User clicked photo tile (future: expand photo)

**Rendering**:
- Virtual scrolling enabled for >50 photos
- Lazy-loads thumbnails as they enter viewport
- Shows placeholder while loading

---

## Database Layer API

### `database.initialize(): Promise<void>`

**Purpose**: Set up SQLite database and create schema

**Behavior**:
- Creates tables if not exist (idempotent)
- Runs migrations
- Opens connection pool

**Error Handling**:
```javascript
throws: {
  type: 'DATABASE_ERROR',
  message: 'Failed to initialize database',
  code: 'DB_INIT_FAILED'
}
```

---

### `database.query(sql: string, params?: any[]): Promise<any[]>`

**Purpose**: Execute SELECT query

**Parameters**:
```javascript
sql: string,        // SQL query with ? placeholders
params: any[]       // Parameter values
```

**Returns**:
```javascript
Promise<Row[]>  // Array of row objects
```

**Behavior**:
- Uses prepared statements (prevents SQL injection)
- Returns empty array if no results

---

### `database.run(sql: string, params?: any[]): Promise<{ lastID, changes }>`

**Purpose**: Execute INSERT/UPDATE/DELETE query

**Parameters**:
```javascript
sql: string,
params: any[]
```

**Returns**:
```javascript
Promise<{
  lastID: number,   // Last inserted row ID
  changes: number   // Rows affected
}>
```

---

### `database.transaction(fn: () => Promise<void>): Promise<void>`

**Purpose**: Execute function within transaction (rollback on error)

**Parameters**:
```javascript
async fn: () => {
  // Database calls here
}
```

**Behavior**:
- Begins transaction
- Executes function
- Commits on success, rolls back on error
- Atomic operation

---

## Error Handling Contract

### Standard Error Object

All API calls that throw must use this contract:

```javascript
{
  type: 'VALIDATION_ERROR' | 'DATABASE_ERROR' | 'NOT_FOUND',
  message: string,           // User-friendly message
  code: string,              // Machine-readable code
  originalError?: Error,     // Underlying error (logging only)
  context?: {
    [key: string]: any
  }
}
```

### Error Codes

| Code | HTTP | Meaning |
|------|------|---------|
| VALIDATION_ERROR | 400 | Input validation failed |
| ALBUM_NOT_FOUND | 404 | Album doesn't exist |
| PHOTO_NOT_FOUND | 404 | Photo doesn't exist |
| ALBUM_DUPLICATE_TITLE | 409 | Album title already exists |
| DATABASE_ERROR | 500 | Unexpected database error |
| PHOTO_LIST_FAILED | 500 | Error fetching photos |
| ALBUM_ORDER_UPDATE_FAILED | 500 | Error updating order |

---

## Response Codes & Latency SLA

| Operation | Target Latency | SLA |
|-----------|---|---|
| getAll (20 albums) | < 200ms | 95th percentile |
| getById | < 100ms | 95th percentile |
| getByAlbumId (50 photos) | < 200ms | 95th percentile |
| updateOrder | < 100ms | 95th percentile |
| create | < 150ms | 95th percentile |

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-11-17 | Initial contract definition for MVP |

---

## Future Enhancements (Post-MVP)

- Batch operations: `batchCreate`, `batchDelete`
- Search: `search(query: string)`
- Tagging: Add tags to photos and albums
- Collections: Group albums into collections
- Sharing: Public sharing URLs and permissions
