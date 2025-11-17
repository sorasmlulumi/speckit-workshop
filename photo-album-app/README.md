# Photo Album App

A modern web application for organizing and browsing photo albums with drag-and-drop reordering and responsive tile-based interface.

## Features

- 📂 **View Albums** - Browse all photo albums organized by date
- 🔀 **Drag & Drop** - Reorder albums with intuitive drag-and-drop interface
- 📸 **Photo Tiles** - View photos in responsive tile grid layout
- ⬅️ **Easy Navigation** - Quick back button and keyboard shortcuts
- 📱 **Responsive** - Works perfectly on mobile, tablet, and desktop
- ♿ **Accessible** - WCAG 2.1 AA compliant with keyboard navigation

## Tech Stack

- **Build**: Vite v5.0+
- **Language**: JavaScript ES6+
- **Database**: SQLite3
- **Testing**: Vitest (unit) + Playwright (E2E)
- **Styling**: Vanilla CSS with design tokens
- **No UI Frameworks**: Pure HTML, CSS, and JavaScript

## Project Structure

```
photo-album-app/
├── src/
│   ├── models/          # Data models (Album, Photo, AlbumOrder)
│   ├── services/        # Business logic (albumService, photoService, etc.)
│   ├── ui/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page-level components
│   │   └── utils/       # UI utilities (drag-drop, image loading)
│   ├── utils/           # General utilities (validation, date, errors)
│   ├── styles/          # CSS (global, components, responsive)
│   └── main.js          # Application entry point
├── tests/
│   ├── unit/            # Unit tests
│   ├── integration/      # Integration tests
│   └── e2e/             # End-to-end tests
├── public/              # Static assets
├── index.html           # HTML entry point
├── vite.config.js       # Vite configuration
├── vitest.config.js     # Vitest configuration
└── package.json         # Dependencies and scripts
```

## Quick Start

### Prerequisites

- Node.js 18.0.0 or higher
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix
```

### Development Workflow

This project follows **Test-Driven Development (TDD)**:

1. **Write Tests First** ✍️
   - Create test file for the feature
   - Write tests that describe expected behavior
   - Run tests (they should fail)

2. **Implement Code** 💻
   - Write minimal implementation to pass tests
   - Keep cyclomatic complexity ≤ 10
   - Add JSDoc comments

3. **Run Tests** ✅
   - Verify all tests pass
   - Check test coverage (target: 80%+)

4. **Refactor** 🔧
   - Improve code quality
   - Remove duplication
   - Optimize performance
   - Keep tests passing

### Code Quality Standards

- **Linting**: ESLint with strict rules (0 warnings)
- **Complexity**: Cyclomatic complexity ≤ 10 per function
- **Coverage**: 80%+ code coverage required
- **Formatting**: Prettier for consistent code style
- **Documentation**: JSDoc comments on all public APIs

## Architecture

### Models (Data Layer)

- **Album** - Represents a collection of photos
- **Photo** - Represents an individual image
- **AlbumOrder** - Tracks manual album reordering

### Services (Business Logic)

- **albumService** - Album CRUD operations
- **photoService** - Photo operations and retrieval
- **orderService** - Album reordering logic
- **database** - SQLite connection and queries
- **logger** - Structured logging

### UI Components

- **AlbumCard** - Individual album display
- **AlbumGrid** - Album collection layout
- **PhotoTile** - Photo thumbnail
- **PhotoGrid** - Photo collection layout
- **Header** - Navigation header

### Pages

- **AlbumsPage** - Main albums listing
- **AlbumDetailPage** - Album detail with photos

## Database Schema

### Albums Table

```sql
CREATE TABLE albums (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL UNIQUE,
  dateCreated DATETIME NOT NULL,
  thumbnailPath TEXT,
  photoCount INTEGER NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_albums_dateCreated ON albums(dateCreated);
```

### Photos Table

```sql
CREATE TABLE photos (
  id INTEGER PRIMARY KEY,
  albumId INTEGER NOT NULL FOREIGN KEY REFERENCES albums(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  filenamePath TEXT NOT NULL,
  thumbnailPath TEXT NOT NULL,
  fileSize INTEGER NOT NULL,
  dimensions TEXT NOT NULL,
  uploadDate DATETIME NOT NULL,
  exifDate DATETIME,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_photos_albumId ON photos(albumId);
CREATE INDEX idx_photos_uploadDate ON photos(uploadDate);
```

### Album Order Table

```sql
CREATE TABLE albumOrder (
  id INTEGER PRIMARY KEY,
  albumId INTEGER NOT NULL UNIQUE FOREIGN KEY REFERENCES albums(id) ON DELETE CASCADE,
  sortOrder INTEGER NOT NULL DEFAULT 999999,
  lastModified DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_albumOrder_sortOrder ON albumOrder(sortOrder);
```

## Performance Targets

- Initial page load: < 2 seconds (3G network)
- Photo tile rendering: < 100ms
- Drag-drop visual feedback: Zero-latency
- Bundle size: < 300KB (gzipped)
- Memory usage: < 150MB per session
- Core Web Vitals:
  - LCP (Largest Contentful Paint): < 2.5s
  - FID (First Input Delay): < 100ms
  - CLS (Cumulative Layout Shift): < 0.1

## Accessibility

- WCAG 2.1 AA compliant
- Keyboard navigation support
- Screen reader friendly (ARIA labels)
- Focus indicators for all interactive elements
- Color contrast ratio: 4.5:1 minimum

## Testing

### Unit Tests

Test individual functions and methods in isolation.

```bash
npm run test
```

### Integration Tests

Test interactions between components and services.

```bash
npm run test:coverage
```

### E2E Tests

Test complete user workflows with Playwright.

```bash
npm run test
```

### Coverage Report

Generate detailed coverage report:

```bash
npm run test:coverage
```

Target: **80%+ code coverage**

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari 14+, Chrome Mobile 90+)

## Contributing

This project follows strict code quality guidelines:

1. Write tests before implementation
2. Maintain 80%+ code coverage
3. Pass all linting checks
4. Follow naming conventions
5. Document public APIs with JSDoc
6. Keep functions simple (complexity ≤ 10)

## Scripts Reference

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm test` | Run all tests once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Generate coverage report |
| `npm run lint` | Check code quality |
| `npm run lint:fix` | Fix linting issues |

## Troubleshooting

### Dev Server Not Starting

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Tests Failing

```bash
# Clear test cache and run again
npm run test -- --clearCache
npm run test
```

### Build Issues

```bash
# Clean build
rm -rf dist
npm run build
```

## License

MIT

## Documentation

- [Implementation Plan](../specs/001-photo-albums/plan.md)
- [Data Model](../specs/001-photo-albums/data-model.md)
- [API Contracts](../specs/001-photo-albums/contracts/)
- [Research & Decisions](../specs/001-photo-albums/research.md)
