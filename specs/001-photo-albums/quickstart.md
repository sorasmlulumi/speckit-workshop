# Quick Start Guide: Photo Album Application

**Date**: 2025-11-17  
**Feature**: Photo Album Organization & Management  
**Branch**: `001-photo-albums`

## Project Setup

### Prerequisites

- Node.js 18+ (includes npm)
- SQLite3 command-line tool (optional, for database inspection)

### Installation

```bash
# Clone repository (if not already done)
git clone <repository>
cd photo-album-app

# Install dependencies
npm install

# Verify installation
npm run check
```

### Dependency Breakdown

```json
{
  "devDependencies": {
    "vite": "^4.x",           // Build tool
    "vitest": "^0.x",         // Unit testing
    "@vitest/ui": "^0.x",     // Test UI
    "playwright": "^1.x",     // E2E testing
    "eslint": "^8.x",         // Linting
    "@playwright/test": "^1.x"
  },
  "dependencies": {
    "sqlite3": "^5.x",        // SQLite driver
    "better-sqlite3": "^8.x"  // (Alternative: synchronous SQLite)
  }
}
```

**Zero additional frameworks**: No React, Vue, Svelte, or UI frameworks required.

---

## Directory Structure

```
photo-album-app/
├── src/
│   ├── index.html           # Entry point
│   ├── main.js              # App bootstrap
│   ├── styles/
│   │   ├── global.css       # Global styles & design tokens
│   │   ├── components.css   # Component styling
│   │   └── responsive.css   # Media queries
│   ├── models/
│   │   ├── Album.js         # Album data model
│   │   ├── Photo.js         # Photo data model
│   │   └── AlbumOrder.js    # Order model
│   ├── services/
│   │   ├── database.js      # SQLite wrapper
│   │   ├── albumService.js  # Album operations
│   │   ├── photoService.js  # Photo operations
│   │   ├── orderService.js  # Reorder logic
│   │   └── logger.js        # Logging utility
│   ├── ui/
│   │   ├── components/
│   │   │   ├── AlbumCard.js
│   │   │   ├── PhotoTile.js
│   │   │   └── ... (other components)
│   │   ├── pages/
│   │   │   ├── AlbumsPage.js
│   │   │   └── AlbumDetailPage.js
│   │   └── utils/
│   │       ├── dragDrop.js
│   │       └── imageLoader.js
│   └── utils/
│       ├── date.js          # Date formatting
│       └── validation.js    # Data validation
├── tests/
│   ├── unit/
│   │   ├── models/
│   │   ├── services/
│   │   └── ui/
│   ├── integration/
│   └── e2e/
├── public/
│   └── sample-data/         # Test photos
├── vite.config.js           # Build configuration
├── vitest.config.js         # Test configuration
├── eslintrc.js              # Linting configuration
├── package.json
└── README.md
```

---

## Development Workflow

### 1. Start Development Server

```bash
npm run dev
```

**Output**:
```
  VITE v4.x ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

- Hot Module Replacement (HMR) enabled
- Database initialized on first run
- Sample data loaded (if provided)

### 2. Run Tests During Development

```bash
# Unit tests only
npm run test

# Unit tests with UI
npm run test:ui

# Watch mode (re-run on file change)
npm run test:watch

# E2E tests
npm run test:e2e

# Coverage report
npm run test:coverage
```

### 3. Build for Production

```bash
npm run build

# Output: dist/ directory ready for deployment
```

**Build output**:
```
dist/
├── index.html
├── main-<hash>.js      # < 300KB gzipped
└── style-<hash>.css
```

### 4. Database Inspection

```bash
# Open SQLite CLI
sqlite3 photos.db

# List tables
.tables

# Inspect schema
.schema albums

# Query albums
SELECT * FROM albums LIMIT 5;

# Exit
.quit
```

---

## TDD Workflow (Test-First Development)

### Step 1: Write Test

```javascript
// tests/unit/models/Album.test.js
describe('Album', () => {
  it('should create album with auto-generated title', () => {
    const album = new Album({
      dateCreated: '2025-11-17'
    });
    
    expect(album.title).toBe('November 2025');
  });
});
```

### Step 2: Run Test (Fails)

```bash
npm run test -- Album.test.js
```

**Output**:
```
✗ Album > should create album with auto-generated title
```

### Step 3: Implement Code

```javascript
// src/models/Album.js
export class Album {
  constructor({ dateCreated, title }) {
    this.dateCreated = dateCreated;
    this.title = title || this.generateTitle(dateCreated);
  }

  generateTitle(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  }
}
```

### Step 4: Run Test (Passes)

```bash
npm run test -- Album.test.js
```

**Output**:
```
✓ Album > should create album with auto-generated title
```

### Step 5: Refactor (if needed)

Keep test passing while improving code quality.

---

## Key Files to Understand

### Configuration Files

**vite.config.js**
```javascript
export default {
  root: 'src',
  build: {
    outDir: '../dist',
    sourcemap: false,
    minify: 'terser'
  },
  server: {
    port: 5173,
    hmr: true
  }
}
```

**vitest.config.js**
```javascript
export default {
  test: {
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'tests/']
    }
  }
}
```

**eslintrc.js**
```javascript
export default {
  env: { browser: true, es2020: true },
  extends: 'eslint:recommended',
  rules: {
    'no-console': 'warn',
    'complexity': ['error', 10],
    'no-var': 'error',
    'semi': 'error'
  }
}
```

### Entry Point

**src/index.html**
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Photo Albums</title>
  <link rel="stylesheet" href="./styles/global.css">
</head>
<body>
  <div id="app"></div>
  <script type="module" src="./main.js"></script>
</body>
</html>
```

**src/main.js**
```javascript
import { database } from './services/database.js';
import { AlbumsPage } from './ui/pages/AlbumsPage.js';

async function app() {
  // Initialize database
  await database.initialize();

  // Mount app
  const root = document.getElementById('app');
  const albumsPage = new AlbumsPage(root);
  await albumsPage.render();

  // Listen for navigation
  window.addEventListener('navigate', async (e) => {
    if (e.detail.albumId) {
      // Navigate to album detail
    }
  });
}

app().catch(console.error);
```

---

## Database Setup

### Initialize Database

The database is created automatically on first app load:

```javascript
// src/services/database.js
export async function initialize() {
  const db = new Database('photos.db');
  
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS albums (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL UNIQUE,
      dateCreated DATETIME NOT NULL,
      thumbnailPath TEXT,
      photoCount INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    );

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
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (albumId) REFERENCES albums(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS albumOrder (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      albumId INTEGER NOT NULL UNIQUE,
      sortOrder INTEGER DEFAULT 999999,
      lastModified DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (albumId) REFERENCES albums(id) ON DELETE CASCADE
    );

    -- Indexes
    CREATE INDEX IF NOT EXISTS idx_albums_dateCreated ON albums(dateCreated);
    CREATE INDEX IF NOT EXISTS idx_photos_albumId ON photos(albumId);
    CREATE INDEX IF NOT EXISTS idx_albumOrder_sortOrder ON albumOrder(sortOrder);
  `);
}
```

### Load Sample Data

```bash
# Optional: Load sample photos
npm run load-samples

# Creates:
# - 5 albums (grouped by date)
# - 100 photos distributed across albums
# - Ready for UI testing
```

---

## Common Tasks

### Add New Component

1. Create file: `src/ui/components/MyComponent.js`
2. Export class with render method
3. Add unit tests: `tests/unit/ui/MyComponent.test.js`
4. Integrate in parent component

### Add New Service

1. Create file: `src/services/myService.js`
2. Export functions for operations
3. Add integration tests: `tests/integration/myService.integration.test.js`
4. Use in components via service import

### Fix Lint Errors

```bash
npm run lint
npm run lint:fix
```

### Check Performance

```bash
npm run build
npm run analyze  # Shows bundle size breakdown
```

---

## Troubleshooting

### Port Already in Use

```bash
# Change port in vite.config.js
server: { port: 5174 }
```

### Database Locked

```bash
# SQLite is busy, wait a moment and try again
# If persistent, close all connections and delete photos.db
rm photos.db
npm run dev
```

### Tests Failing

```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npm run test
```

### Build Size Too Large

```bash
# Analyze bundle
npm run analyze

# Check for unexpected imports
npm run lint
```

---

## Performance Monitoring

### Development

```javascript
// Add performance marks
console.time('albums-load');
await albumService.getAll();
console.timeEnd('albums-load');
```

### Production

```javascript
// Use Performance API
const start = performance.now();
const albums = await albumService.getAll();
const duration = performance.now() - start;
logger.info(`Albums loaded in ${duration}ms`);
```

---

## Next Steps

1. ✅ Review this setup
2. ✅ Run `npm install` and `npm run dev`
3. ✅ Open http://localhost:5173
4. ✅ Run tests: `npm run test`
5. ✅ Start implementing features following TDD
6. ✅ Keep coverage above 80%
7. ✅ Run build to verify bundle size < 300KB

---

## Additional Resources

- [Vite Documentation](https://vitejs.dev)
- [Vitest Documentation](https://vitest.dev)
- [Playwright Documentation](https://playwright.dev)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)
