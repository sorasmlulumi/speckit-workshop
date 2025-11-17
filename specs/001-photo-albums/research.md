# Technical Research: Photo Album Application

**Date**: 2025-11-17  
**Feature**: Photo Album Organization & Management  
**Branch**: `001-photo-albums`

## Research Findings & Technical Decisions

### 1. Album Naming Convention

**Decision**: Auto-generated from date with future extensibility for user-provided names

**Rationale**: 
- Simplifies MVP by eliminating custom naming UI while maintaining full functionality
- Auto-generated format (e.g., "November 2025") provides semantic organization
- SQLite schema includes title field for future enhancement
- Reduces scope without limiting future extensibility

**Alternatives Considered**:
- **User-editable names**: Would require edit UI, validation, and persistence logic. Deferred to Phase 2.
- **File system directory names**: Would create tight coupling to file system; avoided for flexibility
- **Auto-generated with custom aliases**: Complexity not justified for MVP; user naming is more valuable

**Implementation**: Album titles auto-generated from creation date; schema supports future user edits

---

### 2. Single-User vs. Multi-User Architecture

**Decision**: Single-user for MVP; architecture supports future multi-user extension

**Rationale**:
- MVP can be built faster without authentication, role-based access control, or data isolation
- SQLite suitable for single-user desktop/local app usage
- User ID field in schema allows future migration to multi-user
- No additional complexity in current phase

**Alternatives Considered**:
- **Multi-user from start**: Would require user authentication, access control, and schema changes. Increases scope 3x.
- **Personal albums only**: Would still require auth layer; marginal benefit over single-user approach
- **Cloud-based**: Would require backend infrastructure; violates zero-external-dependency constraint

**Implementation**: Single-user application; userID hardcoded as "local_user" for future compatibility

---

### 3. Date Source for Album Grouping

**Decision**: Album creation date; support for EXIF photo metadata in future releases

**Rationale**:
- Album creation date is immediately available and queryable from database
- Eliminates need for EXIF parsing on initial MVP (reduces dependencies)
- Provides logical grouping: "photos added on this date"
- EXIF extraction can be added as photo enhancement in Phase 2

**Alternatives Considered**:
- **Photo EXIF metadata**: Requires JPEG parsing library; adds complexity and bundle size
- **Earliest photo date in album**: More accurate but requires scanning all photos on load
- **User-selectable per album**: Adds UI complexity; users need first version before customization

**Implementation**: 
- Album.groupingDate = album.createdAt
- Photo metadata parsed but grouped by parent album date
- Future: Optional EXIF-based sorting as secondary sort key

---

### 4. Image Storage & Thumbnail Generation

**Decision**: Local file system with pre-generated thumbnails stored in database

**Rationale**:
- Zero external dependencies (no cloud storage required)
- Thumbnails pre-generated during photo import phase (assumed in MVP)
- Database stores thumbnail paths and metadata
- Original image paths stored for full-view access

**Alternatives Considered**:
- **On-the-fly thumbnail generation**: Would require image processing library; high latency on first view
- **Cloud storage**: Violates zero-external-dependency requirement
- **Base64 encoded thumbnails**: Bloats database; defeats performance targets

**Implementation**:
- Photos table stores: `filenamePath` (original), `thumbnailPath` (pre-generated)
- Lazy-load thumbnails with fallback placeholder
- Error handling for missing files

---

### 5. Drag-and-Drop Implementation

**Decision**: Native HTML5 Drag & Drop API with custom visual feedback

**Rationale**:
- Zero library dependency required
- Native browser support across all modern browsers
- Immediate visual feedback without network latency
- Simple, well-supported API for album reordering

**Alternatives Considered**:
- **Touch-specific library**: Adds dependency; not necessary with HTML5 API
- **Custom mouse event handlers**: Reinvents wheel; HTML5 API proven and tested
- **Third-party drag-drop library**: Increases bundle size; vanilla implementation sufficient

**Implementation**:
- `dragstart`: Store album ID, create custom drag image
- `dragover`: Highlight drop target, validate position
- `drop`: Update order in database, trigger UI re-render
- `dragend`: Clean up visual state
- Support both mouse and touch events

---

### 6. Database Schema & Performance

**Decision**: SQLite with optimized schema for common queries

**Rationale**:
- SQLite ideal for local, single-user storage
- Zero server infrastructure required
- Supports concurrent reads and writes sufficient for single user
- Query performance acceptable for 1000+ photos via proper indexing

**Key Optimizations**:
- **Index on albums.dateCreated**: Fast date-based filtering and sorting
- **Index on photos.albumId**: Fast photo lookup by album
- **Index on albumOrder.albumId**: Fast order lookups
- **Prepared statements**: Prevent SQL injection, improve performance

**Schema**:
```sql
Albums:
  - id (INTEGER PRIMARY KEY)
  - title (TEXT) - auto-generated from date
  - dateCreated (DATETIME)
  - thumbnailPath (TEXT)
  - photoCount (INTEGER) - denormalized for performance
  - createdAt (DATETIME)
  - updatedAt (DATETIME)

Photos:
  - id (INTEGER PRIMARY KEY)
  - albumId (INTEGER FOREIGN KEY)
  - filename (TEXT)
  - filenamePath (TEXT)
  - thumbnailPath (TEXT)
  - fileSize (INTEGER)
  - dimensions (TEXT) - JSON: {width, height}
  - uploadDate (DATETIME)
  - createdAt (DATETIME)

AlbumOrder:
  - id (INTEGER PRIMARY KEY)
  - albumId (INTEGER FOREIGN KEY)
  - sortOrder (INTEGER) - manual position
  - lastModified (DATETIME)
```

---

### 7. Performance Optimization Strategy

**Decision**: Progressive enhancement with virtual scrolling for large datasets

**Rationale**:
- Initial paint focuses on first 20 albums (< 2s target)
- Lazy-load remaining albums as user scrolls
- Virtual scrolling for 100+ album displays
- Photo tiles render in viewport only

**Implementation**:
- **Album Loading**: Load first 20, fetch next 20 on scroll near bottom
- **Photo Loading**: Render visible tiles, placeholder for off-screen
- **Image Lazy Loading**: Use `<img loading="lazy">` with fallback for older browsers
- **Memory Management**: Remove off-screen DOM nodes to stay < 150MB

---

### 8. Testing Strategy

**Decision**: TDD with Vitest unit tests + Playwright E2E tests

**Rationale**:
- Vitest: Fast, lightweight unit testing for business logic
- Playwright: E2E testing for critical user journeys
- No additional framework overhead required
- Meets 80%+ coverage requirement

**Test Coverage**:
- **Unit (70%)**: Models, services, utilities
- **Integration (20%)**: Database operations, album operations
- **E2E (10%)**: Critical user paths (view albums, drag-drop, browse photos)

---

### 9. Responsive Design Breakpoints

**Decision**: Mobile-first approach with 3 responsive breakpoints

**Rationale**:
- Meets spec requirement: 3 tiles (desktop), 2 (tablet), 1 (mobile)
- Mobile-first simplifies CSS and ensures core functionality on constrained devices
- CSS Grid native support for layout flexibility

**Breakpoints**:
- **Mobile**: 375px - 768px (1 tile per row)
- **Tablet**: 768px - 1280px (2 tiles per row)
- **Desktop**: 1280px+ (3 tiles per row)

---

### 10. Accessibility Compliance (WCAG 2.1 AA)

**Decision**: Semantic HTML + ARIA labels + keyboard navigation

**Rationale**:
- Constitutional requirement: WCAG 2.1 AA minimum
- Keyboard navigation essential for accessibility
- ARIA labels ensure screen reader compatibility
- Semantic HTML reduces additional markup

**Implementation**:
- `<button>` for all interactive elements (not `<div>`)
- `role="main"`, `role="region"` for content sections
- `aria-label` for icon-only buttons
- `tabindex` management for drag-drop interactions
- Focus indicators with minimum 3px border
- Color contrast ratio ≥ 4.5:1 for text

---

## Dependencies Approved for MVP

### Required
- **Vite**: Build tool (already assumed)
- **sqlite3** (npm): SQLite driver for Node.js backend/CLI
- **Vitest**: Unit test framework
- **Playwright**: E2E test framework

### Optional (consider for Phase 2)
- **sharp**: Image processing (EXIF parsing, thumbnail generation)
- **date-fns**: Date formatting utility
- **zod**: Runtime type validation

### Explicitly Excluded (zero-dependency commitment)
- **React, Vue, Svelte**: Framework overhead unnecessary
- **lodash**: Vanilla JavaScript sufficient
- **moment.js**: Native Date API + simple utilities sufficient
- **Bootstrap, Tailwind**: Custom CSS with design tokens sufficient

---

## Resolved Clarifications

1. ✅ Album naming: Auto-generated from date
2. ✅ User model: Single-user MVP
3. ✅ Date source: Album creation date
4. ✅ Image storage: Local file system with pre-generated thumbnails
5. ✅ Drag-drop: Native HTML5 Drag & Drop API
6. ✅ Database: SQLite with optimized schema
7. ✅ Performance: Progressive enhancement + virtual scrolling
8. ✅ Testing: Vitest + Playwright
9. ✅ Responsive: Mobile-first CSS Grid
10. ✅ Accessibility: Semantic HTML + ARIA + keyboard nav

---

## Assumptions Validated

- ✅ Photos are pre-imported/uploaded (handled by import phase)
- ✅ SQLite suitable for single-user local storage
- ✅ Vanilla JavaScript meets performance targets
- ✅ HTML5 Drag & Drop API widely supported
- ✅ Database connection pooling not required (single-user)

---

## Next Steps

1. **Phase 1**: Generate data-model.md and API contracts
2. **Phase 1**: Update agent context with new technologies
3. **Phase 2**: Break plan into tasks for implementation
4. **Phase 3**: Begin TDD implementation following test-first mandate
