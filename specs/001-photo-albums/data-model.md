# Data Model: Photo Album Application

**Date**: 2025-11-17  
**Feature**: Photo Album Organization & Management  
**Branch**: `001-photo-albums`

## Entity Definitions

### Album

**Purpose**: Represents a collection of photos grouped by date

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, AUTO INCREMENT | Unique album identifier |
| title | TEXT | NOT NULL, UNIQUE | Auto-generated from createdAt (e.g., "November 2025") |
| dateCreated | DATETIME | NOT NULL | Album creation date, used for grouping |
| thumbnailPath | TEXT | NULL | Path to album cover image (first photo thumbnail) |
| photoCount | INTEGER | NOT NULL, DEFAULT 0 | Denormalized count of photos for performance |
| createdAt | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| updatedAt | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Last modification timestamp |

**Validation Rules**:
- `title`: Must be non-empty string, max 255 characters
- `dateCreated`: Must be valid ISO 8601 datetime
- `photoCount`: Must be ≥ 0 integer
- `thumbnailPath`: If set, must be valid file path (can be null for empty albums)

**Relationships**:
- One-to-Many with Photos (one album contains many photos)
- One-to-One with AlbumOrder (each album has one sort order entry)

**State Transitions**:
- Created → Active → (future: Archived, Deleted)
- Current MVP only supports Created/Active states

**Indexes**:
- PRIMARY KEY on `id` (implicit)
- UNIQUE INDEX on `title` (for quick lookup)
- INDEX on `dateCreated` (for sorting and grouping)

---

### Photo

**Purpose**: Represents an individual photograph with metadata

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, AUTO INCREMENT | Unique photo identifier |
| albumId | INTEGER | NOT NULL, FOREIGN KEY → Album(id) | Reference to parent album |
| filename | TEXT | NOT NULL | Original filename (e.g., "photo_001.jpg") |
| filenamePath | TEXT | NOT NULL | Full path to original image file |
| thumbnailPath | TEXT | NOT NULL | Full path to thumbnail image file |
| fileSize | INTEGER | NOT NULL | File size in bytes |
| dimensions | TEXT | NOT NULL | JSON string: `{"width": 1920, "height": 1080}` |
| uploadDate | DATETIME | NOT NULL | When photo was uploaded/imported |
| exifDate | DATETIME | NULL | Optional EXIF capture date (future enhancement) |
| createdAt | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation timestamp |
| updatedAt | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Last modification timestamp |

**Validation Rules**:
- `albumId`: Must reference existing Album record (foreign key constraint)
- `filename`: Must be non-empty, max 255 characters
- `filenamePath`: Must be valid, non-empty file path
- `thumbnailPath`: Must be valid, non-empty file path
- `fileSize`: Must be positive integer
- `dimensions`: Must be valid JSON with width/height as positive integers
- `uploadDate`: Must be valid ISO 8601 datetime
- `exifDate`: If set, must be valid ISO 8601 datetime (allows null)

**Relationships**:
- Many-to-One with Album (many photos belong to one album)

**Cascade Behavior**:
- ON DELETE CASCADE from Album: Deletes all photos in album
- ON UPDATE CASCADE: Updates albumId references if album is modified

**Indexes**:
- PRIMARY KEY on `id` (implicit)
- FOREIGN KEY INDEX on `albumId` (for filtering by album)
- INDEX on `uploadDate` (for sorting within album)

---

### AlbumOrder

**Purpose**: Tracks manual album reordering overriding date-based sort

**Fields**:

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, AUTO INCREMENT | Unique order record identifier |
| albumId | INTEGER | NOT NULL, FOREIGN KEY → Album(id), UNIQUE | Reference to album |
| sortOrder | INTEGER | NOT NULL, DEFAULT 999999 | Manual sort position (higher = later) |
| lastModified | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | When order was last changed |

**Validation Rules**:
- `albumId`: Must reference existing Album record; unique constraint ensures one order per album
- `sortOrder`: Must be non-negative integer; 999999 = last position (unordered)
- `lastModified`: Must be valid ISO 8601 datetime

**Relationships**:
- One-to-One with Album (each album has exactly one order entry)

**Cascade Behavior**:
- ON DELETE CASCADE from Album: Deletes order entry if album is deleted
- Automatically created when album is created with default sort order

**Indexes**:
- PRIMARY KEY on `id` (implicit)
- UNIQUE FOREIGN KEY INDEX on `albumId` (ensures one-to-one)
- INDEX on `sortOrder` (for efficient ordering queries)

---

## Data Access Patterns

### Query: Fetch Albums (Ordered by Manual Sort, then Date)

```sql
SELECT a.* FROM albums a
LEFT JOIN albumOrder ao ON a.id = ao.albumId
ORDER BY COALESCE(ao.sortOrder, a.dateCreated) ASC, a.dateCreated DESC
LIMIT ? OFFSET ?
```

**Performance**: Indexed on sortOrder and dateCreated; supports pagination

**Use Case**: Load albums page with user's custom order

---

### Query: Fetch Photos for Album

```sql
SELECT p.* FROM photos p
WHERE p.albumId = ?
ORDER BY p.uploadDate ASC
```

**Performance**: Indexed foreign key on albumId; fast album lookup

**Use Case**: Load tile grid for specific album

---

### Query: Get Album Metadata (with Photo Count)

```sql
SELECT a.id, a.title, a.dateCreated, a.thumbnailPath, COUNT(p.id) as photoCount
FROM albums a
LEFT JOIN photos p ON a.id = p.albumId
WHERE a.id = ?
GROUP BY a.id
```

**Performance**: Denormalized photoCount field serves as cache; avoids COUNT() on large albums

**Use Case**: Display album card with photo count

---

### Query: Reorder Albums

```sql
UPDATE albumOrder 
SET sortOrder = ?, lastModified = CURRENT_TIMESTAMP
WHERE albumId = ?
```

**Performance**: Direct update with minimal data; indexed on albumId

**Use Case**: Persist drag-and-drop reordering

---

### Query: Group Albums by Date

```sql
SELECT 
  STRFTIME('%Y-%m', a.dateCreated) as monthYear,
  COUNT(*) as albumCount
FROM albums a
GROUP BY monthYear
ORDER BY monthYear DESC
```

**Performance**: INDEX on dateCreated; groups efficiently

**Use Case**: Display month/year headers for album grouping

---

## State Management

### Album Lifecycle

```
Creation:
  1. User imports photos
  2. Album record created with dateCreated = now()
  3. AlbumOrder record auto-created with sortOrder = 999999
  4. Photos added to album

Reordering:
  5. User drags album to new position
  6. AlbumOrder.sortOrder updated
  7. lastModified timestamp updated
  8. Frontend re-renders with new order

Future States (not in MVP):
  - Archive: Hide from main view, retain data
  - Delete: Remove album and cascade delete photos
  - Share: Add access control (multi-user phase)
```

---

## Migration Strategy

### Phase 0 (Current - MVP)

```sql
-- Create albums table
CREATE TABLE albums (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL UNIQUE,
  dateCreated DATETIME NOT NULL,
  thumbnailPath TEXT,
  photoCount INTEGER NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create photos table
CREATE TABLE photos (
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

-- Create albumOrder table
CREATE TABLE albumOrder (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  albumId INTEGER NOT NULL UNIQUE,
  sortOrder INTEGER NOT NULL DEFAULT 999999,
  lastModified DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (albumId) REFERENCES albums(id) ON DELETE CASCADE
);

-- Create indexes
CREATE INDEX idx_albums_dateCreated ON albums(dateCreated);
CREATE INDEX idx_albums_title ON albums(title);
CREATE INDEX idx_photos_albumId ON photos(albumId);
CREATE INDEX idx_photos_uploadDate ON photos(uploadDate);
CREATE INDEX idx_albumOrder_sortOrder ON albumOrder(sortOrder);
```

### Phase 1+ (Future Enhancements)

- Add `exifDate` usage for EXIF-based sorting
- Add `archived` boolean field for album archiving
- Add user authentication: userId foreign key to users table
- Add sharing permissions table for multi-user support

---

## Data Consistency Rules

### Invariants

1. **Album-Photo Consistency**: Every photo must have valid reference to existing album
   - Enforced by: FOREIGN KEY constraint with ON DELETE CASCADE
   
2. **AlbumOrder Uniqueness**: Each album has exactly one order entry
   - Enforced by: UNIQUE constraint on AlbumOrder.albumId
   
3. **Sort Order Validity**: sortOrder values must not conflict
   - Enforced by: Application logic ensures gaps; allows reordering within gaps
   
4. **Photo Count Accuracy**: photoCount field stays in sync with actual photo count
   - Enforced by: Triggers on photo insert/delete (future) or application logic

### Referential Integrity

- Foreign key constraints enforce album existence before photo insert
- Cascade delete ensures orphaned photos don't remain if album is deleted
- Cascade delete ensures album order is removed if album is deleted

---

## Performance Considerations

### Query Performance Targets

- **List albums**: < 500ms for 100 albums with sort calculation
- **Load single album**: < 200ms for 50 photos (indexed by albumId)
- **Reorder operation**: < 100ms single UPDATE statement
- **Photo tile rendering**: < 100ms per 20 tiles (virtual scrolling)

### Memory Optimization

- Load first 20 albums on initial page load (~100KB)
- Load additional albums on-demand as user scrolls
- Keep only visible photo tiles in DOM (virtual scrolling)
- Lazy-load thumbnail images with placeholder

### Disk Optimization

- SQLite database: ~5MB for 1000 photos + metadata
- Thumbnail images: ~50-200KB each (pre-generated)
- Original images: Not managed by app (stored separately)

---

## Testing Checklist

- [ ] Album creation with valid/invalid data
- [ ] Photo insertion with foreign key constraint
- [ ] Cascade delete: Album deletion removes all photos
- [ ] AlbumOrder uniqueness constraint
- [ ] Query performance on 1000 album dataset
- [ ] Concurrent photo uploads to same album
- [ ] Reorder persistence after database restart
- [ ] Sort order calculation with mixed manual/date-based ordering
- [ ] NULL handling for optional fields (thumbnailPath, exifDate)
- [ ] Edge case: album with 0 photos (photoCount = 0)
