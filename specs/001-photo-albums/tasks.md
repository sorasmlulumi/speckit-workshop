# Tasks: Photo Album Organization & Management

**Input**: Design documents from `/specs/001-photo-albums/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story (P1, P2 priority) to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

---

## Dependency Graph

```
Phase 1: Setup (T001-T003)
    ↓
Phase 2: Foundational (T004-T015)
    ├── Albums Database Schema
    ├── Photos Database Schema
    ├── AlbumOrder Database Schema
    ├── Database Service Layer
    ├── Design Tokens & Base Styles
    └── Navigation & Page Routing
    ↓
Phase 3: User Story 1 - View Albums (T016-T031) [P1] 🎯 MVP
    ├── Album Model (T016-T017)
    ├── Album Service (T018-T020)
    ├── Album Components (T021-T025)
    ├── Album Page (T026-T027)
    └── Unit & Integration Tests (T028-T031)
    ↓
Phase 4: User Story 2 - Drag-Drop Reordering (T032-T048) [P1]
    ├── AlbumOrder Model (T032-T033)
    ├── Order Service (T034-T035)
    ├── Drag-Drop Implementation (T036-T042)
    ├── Visual Feedback (T043-T045)
    └── Unit & E2E Tests (T046-T048)
    ↓
Phase 5: User Story 3 - Browse Photos (T049-T065) [P1]
    ├── Photo Model (T049-T050)
    ├── Photo Service (T051-T053)
    ├── Photo Grid Components (T054-T059)
    ├── Album Detail Page (T060-T061)
    └── Unit & Integration Tests (T062-T065)
    ↓
Phase 6: User Story 4 - Navigate Back (T066-T073) [P2]
    ├── Navigation Controls (T066-T068)
    ├── History Management (T069-T070)
    └── Navigation Tests (T071-T073)
    ↓
Phase 7: Polish & Cross-Cutting (T074-T090)
    ├── Performance Optimization (T074-T077)
    ├── Error Handling (T078-T080)
    ├── Accessibility (T081-T083)
    ├── Responsive Design (T084-T086)
    └── Documentation (T087-T090)
```

### Parallel Execution Examples

**Opportunity 1 - Database Schema Setup (Phase 2):**
- T005, T006, T007 can run in parallel (different tables, no dependencies)

**Opportunity 2 - Album Display Components (Phase 3):**
- T021, T022, T023, T024, T025 can run in parallel (different components, no dependencies)

**Opportunity 3 - Drag-Drop Components (Phase 4):**
- T036, T037, T038 can run in parallel (different utility files, no dependencies)

**Opportunity 4 - Photo Components (Phase 5):**
- T054, T055, T056, T057, T058, T059 can run in parallel (different components, no dependencies)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project structure per implementation plan in `photo-album-app/` with src/, tests/, public/ directories
- [ ] T002 Initialize Vite project with package.json, vite.config.js, vitest.config.js in `photo-album-app/`
- [ ] T003 [P] Configure ESLint and Prettier in `photo-album-app/` with strict rules (complexity ≤ 10, no warnings)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Database Initialization & Schema

- [ ] T004 Create database initialization service in `photo-album-app/src/services/database.js` with connection pooling
- [ ] T005 [P] Create albums table schema in SQLite with indexes (dateCreated, title) in migration script
- [ ] T006 [P] Create photos table schema in SQLite with foreign keys and indexes (albumId, uploadDate)
- [ ] T007 [P] Create albumOrder table schema in SQLite for manual sorting with unique constraint on albumId

### Base Services & Utilities

- [ ] T008 Implement database query wrapper with prepared statements and transaction support in `src/services/database.js`
- [ ] T009 [P] Create logger service with structured logging (DEBUG, INFO, WARN, ERROR levels) in `src/services/logger.js`
- [ ] T010 [P] Create error handler utility with standard error codes and messages in `src/utils/errors.js`
- [ ] T011 [P] Create date utility functions (format, parse, group by month) in `src/utils/date.js`
- [ ] T012 [P] Create validation utility functions (email, required fields, etc.) in `src/utils/validation.js`

### Styling & Design Tokens

- [ ] T013 Create global CSS with design tokens (colors, typography, spacing) as CSS custom properties in `src/styles/global.css`
- [ ] T014 [P] Create component base styles in `src/styles/components.css` (buttons, cards, inputs)
- [ ] T015 [P] Create responsive breakpoints and utilities in `src/styles/responsive.css` (mobile-first)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - View All Albums Organized by Date (Priority: P1) 🎯 MVP

**Goal**: Users can open the application and see all albums grouped and sorted by date (most recent first).

**Independent Test**: Load app with sample albums → Verify albums display sorted by date DESC → Confirm date grouping headers appear → Success ✓

### Models for User Story 1

- [ ] T016 [P] [US1] Create Album class with properties (id, title, dateCreated, photoCount, thumbnailPath) in `src/models/Album.js`
- [ ] T017 [P] [US1] Add Album validation methods and helper functions in `src/models/Album.js`

### Services for User Story 1

- [ ] T018 [US1] Create albumService with `getAll()` method (pagination, sorted by date) in `src/services/albumService.js`
- [ ] T019 [P] [US1] Implement database query for albums sorted by dateCreated DESC in `src/services/albumService.js`
- [ ] T020 [P] [US1] Add error handling and logging to albumService methods in `src/services/albumService.js`

### UI Components for User Story 1

- [ ] T021 [P] [US1] Create AlbumCard component with display logic in `src/ui/components/AlbumCard.js`
- [ ] T022 [P] [US1] Create AlbumGrid component for layout in `src/ui/components/AlbumGrid.js`
- [ ] T023 [P] [US1] Create DateGroupHeader component for month grouping in `src/ui/components/DateGroupHeader.js`
- [ ] T024 [P] [US1] Create LoadingPlaceholder component for skeleton loading in `src/ui/components/LoadingPlaceholder.js`
- [ ] T025 [P] [US1] Create EmptyState component for no albums message in `src/ui/components/EmptyState.js`

### Pages for User Story 1

- [ ] T026 [US1] Create AlbumsPage component that loads and displays albums in `src/ui/pages/AlbumsPage.js` (depends on T018, T021, T022, T023)
- [ ] T027 [US1] Add HTML structure and CSS styling for albums page in `src/ui/pages/AlbumsPage.js`

### Tests for User Story 1 (TDD)

- [ ] T028 [P] [US1] Write unit tests for Album model in `tests/unit/models/Album.test.js` (BEFORE implementation)
- [ ] T029 [P] [US1] Write unit tests for albumService methods in `tests/unit/services/albumService.test.js` (BEFORE implementation)
- [ ] T030 [P] [US1] Write integration tests for album database operations in `tests/integration/album-database.test.js`
- [ ] T031 [P] [US1] Write E2E test for viewing albums in `tests/e2e/view-albums.test.js` with Playwright

**Checkpoint**: User Story 1 complete - albums display sorted by date. MVP deliverable.

---

## Phase 4: User Story 2 - Reorganize Albums via Drag-and-Drop (Priority: P1)

**Goal**: Users can drag albums to reorder them and changes persist after page reload.

**Independent Test**: Load albums → Drag album B to position 0 → Verify visual reorder → Reload page → Verify order persists → Success ✓

### Models for User Story 2

- [ ] T032 [P] [US2] Create AlbumOrder class for sort order tracking in `src/models/AlbumOrder.js`
- [ ] T033 [P] [US2] Add AlbumOrder validation and helper methods in `src/models/AlbumOrder.js`

### Services for User Story 2

- [ ] T034 [US2] Create orderService with `updateOrder()` method for persist drag-drop in `src/services/orderService.js`
- [ ] T035 [P] [US2] Implement atomic database transaction for order updates in `src/services/orderService.js`

### Drag-Drop Implementation for User Story 2

- [ ] T036 [P] [US2] Create dragDrop utility module with event handlers in `src/ui/utils/dragDrop.js`
- [ ] T037 [P] [US2] Implement HTML5 Drag & Drop API handlers (dragstart, dragover, drop, dragend) in `src/ui/utils/dragDrop.js`
- [ ] T038 [P] [US2] Create drop zone validation logic in `src/ui/utils/dragDrop.js`

### Visual Feedback for User Story 2

- [ ] T039 [US2] Update AlbumCard component with draggable attributes and event listeners in `src/ui/components/AlbumCard.js`
- [ ] T040 [P] [US2] Add drag-over visual feedback styles (highlight, placeholder) in `src/styles/components.css`
- [ ] T041 [P] [US2] Create dropZone visual indicator component in `src/ui/components/DropZoneIndicator.js`
- [ ] T042 [P] [US2] Add drag-in-progress cursor and disable feedback in `src/styles/components.css`

### Integration for User Story 2

- [ ] T043 [US2] Integrate dragDrop utility with AlbumsPage component in `src/ui/pages/AlbumsPage.js` (depends on T036, T039)
- [ ] T044 [US2] Add drag-drop event handlers to AlbumGrid component in `src/ui/components/AlbumGrid.js`
- [ ] T045 [US2] Add error handling and rollback on drag-drop failure in `src/ui/pages/AlbumsPage.js`

### Tests for User Story 2 (TDD)

- [ ] T046 [P] [US2] Write unit tests for orderService in `tests/unit/services/orderService.test.js` (BEFORE implementation)
- [ ] T047 [P] [US2] Write integration tests for drag-drop database operations in `tests/integration/drag-drop-operations.test.js`
- [ ] T048 [P] [US2] Write E2E test for drag-drop reordering in `tests/e2e/drag-drop-reorder.test.js` with Playwright

**Checkpoint**: User Stories 1 & 2 complete - albums reorder and persist. Enhanced MVP.

---

## Phase 5: User Story 3 - Browse Photos Within an Album (Priority: P1)

**Goal**: Users can click an album and view all photos in responsive tile grid with uniform sizing.

**Independent Test**: Open album with 20 photos → Verify tiles display → Resize window → Verify grid responsive (3/2/1 tiles) → Success ✓

### Models for User Story 3

- [ ] T049 [P] [US3] Create Photo class with properties (id, albumId, filename, dimensions, paths) in `src/models/Photo.js`
- [ ] T050 [P] [US3] Add Photo validation and helper methods in `src/models/Photo.js`

### Services for User Story 3

- [ ] T051 [US3] Create photoService with `getByAlbumId()` method in `src/services/photoService.js`
- [ ] T052 [P] [US3] Implement paginated photo queries by album in `src/services/photoService.js`
- [ ] T053 [P] [US3] Add thumbnail lazy-loading utility in `src/services/imageLoader.js`

### Photo Components for User Story 3

- [ ] T054 [P] [US3] Create PhotoTile component for individual photo display in `src/ui/components/PhotoTile.js`
- [ ] T055 [P] [US3] Create PhotoGrid component for responsive tile layout in `src/ui/components/PhotoGrid.js`
- [ ] T056 [P] [US3] Create ImagePlaceholder component for loading state in `src/ui/components/ImagePlaceholder.js`
- [ ] T057 [P] [US3] Create ImageErrorFallback component for failed loads in `src/ui/components/ImageErrorFallback.js`
- [ ] T058 [P] [US3] Add CSS Grid styling for responsive tiles in `src/styles/components.css` (3/2/1 columns)
- [ ] T059 [P] [US3] Implement virtual scrolling for 50+ photo optimization in `src/ui/utils/virtualScroll.js`

### Album Detail Page for User Story 3

- [ ] T060 [US3] Create AlbumDetailPage component in `src/ui/pages/AlbumDetailPage.js` (depends on T051, T054, T055)
- [ ] T061 [US3] Add album navigation state routing between AlbumsPage and AlbumDetailPage in `src/main.js`

### Tests for User Story 3 (TDD)

- [ ] T062 [P] [US3] Write unit tests for Photo model in `tests/unit/models/Photo.test.js` (BEFORE implementation)
- [ ] T063 [P] [US3] Write unit tests for photoService in `tests/unit/services/photoService.test.js` (BEFORE implementation)
- [ ] T064 [P] [US3] Write integration tests for photo loading in `tests/integration/photo-loading.test.js`
- [ ] T065 [P] [US3] Write E2E test for browsing photos in `tests/e2e/browse-photos.test.js` with Playwright

**Checkpoint**: User Stories 1, 2 & 3 complete - Full photo browsing experience. Complete MVP.

---

## Phase 6: User Story 4 - Navigate Back from Album View (Priority: P2)

**Goal**: Users can return from album detail page to albums list with state preserved.

**Independent Test**: Open album → Click back → Verify albums page displays → Verify album order unchanged → Success ✓

### Navigation Controls for User Story 4

- [ ] T066 [US4] Create Header component with back button logic in `src/ui/components/Header.js`
- [ ] T067 [P] [US4] Add back button styling in `src/styles/components.css`
- [ ] T068 [P] [US4] Implement keyboard shortcut (ESC) for back navigation in `src/ui/utils/keyboard.js`

### History Management for User Story 4

- [ ] T069 [US4] Implement page state management (current page, album ID) in `src/main.js` or state module
- [ ] T070 [P] [US4] Add browser history API integration for back/forward navigation in `src/ui/utils/history.js`

### Tests for User Story 4 (TDD)

- [ ] T071 [P] [US4] Write unit tests for navigation logic in `tests/unit/navigation.test.js` (BEFORE implementation)
- [ ] T072 [P] [US4] Write E2E test for back navigation in `tests/e2e/navigate-back.test.js` with Playwright
- [ ] T073 [P] [US4] Write E2E test for state preservation on back in `tests/e2e/state-preservation.test.js`

**Checkpoint**: All user stories complete. Full feature ready for production.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Performance optimization, error handling, accessibility, and production readiness

### Performance Optimization

- [ ] T074 Implement image lazy-loading with intersection observer in `src/ui/utils/imageLoader.js`
- [ ] T075 [P] Add virtual scrolling for 100+ album support in `src/ui/components/AlbumGrid.js`
- [ ] T076 [P] Optimize CSS Grid rendering and minimize layout thrashing in `src/styles/components.css`
- [ ] T077 [P] Add performance monitoring and Core Web Vitals tracking in `src/utils/metrics.js`

### Error Handling & Resilience

- [ ] T078 Implement retry logic for failed database operations in `src/services/database.js`
- [ ] T079 [P] Add user-friendly error notifications component in `src/ui/components/ErrorNotification.js`
- [ ] T080 [P] Create error recovery strategies for drag-drop failures in `src/ui/utils/dragDrop.js`

### Accessibility Compliance (WCAG 2.1 AA)

- [ ] T081 Add ARIA labels and roles to all interactive components in `src/ui/components/*.js`
- [ ] T082 [P] Implement keyboard navigation for all functionality in `src/ui/utils/keyboard.js`
- [ ] T083 [P] Verify color contrast ratios and focus indicators in `src/styles/global.css`

### Responsive Design & Mobile

- [ ] T084 Test responsive layout on mobile (375px), tablet (768px), desktop (1920px) viewports
- [ ] T085 [P] Optimize touch interactions for mobile devices in `src/ui/utils/touch.js`
- [ ] T086 [P] Verify responsive images and media queries in `src/styles/responsive.css`

### Documentation & Testing

- [ ] T087 Write JSDoc comments for all public functions in `src/models/`, `src/services/`, `src/ui/`
- [ ] T088 [P] Create README.md with setup, development, and deployment instructions
- [ ] T089 [P] Run full test suite and generate coverage report (target 80%+)
- [ ] T090 Create example/demo data in `public/sample-data/` for testing

---

## Implementation Strategy

### MVP Scope (Recommended Start)
**Phases 1-3 complete User Story 1 for MVP delivery:**
- ✅ Phase 1: Setup
- ✅ Phase 2: Foundation
- ✅ Phase 3: View Albums (P1)
- **Total: 31 tasks, estimated 5-7 days for experienced developer**

### Phase 1 Enhancement
**Add Phase 4 for drag-drop reordering:**
- ✅ Phases 1-4 complete
- **Total: 48 tasks, estimated 7-10 days**

### Phase 2 Enhancement
**Add Phase 5 for photo browsing:**
- ✅ Phases 1-5 complete
- **Total: 65 tasks, estimated 10-14 days**

### Phase 3 Enhancement
**Add Phase 6 for back navigation:**
- ✅ Phases 1-6 complete
- **Total: 73 tasks, estimated 12-16 days**

### Production Ready
**Add Phase 7 for polish:**
- ✅ All phases complete
- **Total: 90 tasks, estimated 16-21 days**

---

## Test Coverage Requirements

Per constitution (TDD mandatory, 80%+ coverage):

| Category | Target | Files |
|----------|--------|-------|
| Unit Tests | 70% | `tests/unit/models/`, `tests/unit/services/`, `tests/unit/utils/` |
| Integration Tests | 20% | `tests/integration/` (database, service interactions) |
| E2E Tests | 10% | `tests/e2e/` (user journeys with Playwright) |
| **Total Coverage** | **80%+** | All public APIs, critical paths |

---

## Execution Guidelines

### TDD Workflow Per Task

1. **Write Test First** (FAIL ❌)
   - Create test file for the task
   - Write test that verifies expected behavior
   - Run test to confirm it fails

2. **Implement Code** (implement until PASS ✅)
   - Write minimal implementation
   - Keep cyclomatic complexity ≤ 10
   - Use meaningful variable names
   - Add JSDoc comments

3. **Run Test** (PASS ✅)
   - Verify test passes
   - Check test coverage

4. **Refactor** (REFACTOR while keeping tests green)
   - Improve code quality
   - Remove duplication
   - Optimize performance
   - Ensure code review ready

### Code Quality Checks

Before marking task complete:
- ✅ ESLint passes with 0 warnings
- ✅ Tests pass (unit + integration if applicable)
- ✅ Test coverage ≥ 80% for new code
- ✅ Cyclomatic complexity ≤ 10
- ✅ JSDoc comments on public APIs
- ✅ No console errors or warnings

### Parallel Task Execution

Tasks marked with [P] can run in parallel IF:
1. Different source files (no merge conflicts)
2. No dependency on incomplete tasks
3. Separate test files

**Example - Phase 3 Parallelization:**
- Developer 1: T021, T022, T023 (Components)
- Developer 2: T016, T017 (Models)
- Developer 3: T018, T019, T020 (Services)
- Developer 4: T028, T029, T030 (Tests)

---

## Completion Checklist

### Before Moving to Next Phase

- [ ] All tasks in current phase marked complete
- [ ] All tests passing (run `npm run test`)
- [ ] No linting errors (run `npm run lint`)
- [ ] Code coverage ≥ 80% (run `npm run test:coverage`)
- [ ] No console errors in browser
- [ ] Performance targets met (measure with DevTools)
- [ ] Accessibility checked (keyboard nav, ARIA labels)
- [ ] Responsive design verified (3 breakpoints)

### Before Marking Task Complete

- [ ] ✅ Tests written (BEFORE code)
- [ ] ✅ Tests passing (green)
- [ ] ✅ ESLint passing (0 warnings)
- [ ] ✅ Coverage ≥ 80% for new code
- [ ] ✅ JSDoc comments added
- [ ] ✅ Cyclomatic complexity ≤ 10
- [ ] ✅ Code review ready

---

## Total Tasks Summary

| Phase | Title | Task Count | Status |
|-------|-------|-----------|--------|
| 1 | Setup | 3 | Not Started |
| 2 | Foundational | 12 | Not Started |
| 3 | User Story 1 - View Albums (P1) | 16 | Not Started |
| 4 | User Story 2 - Drag-Drop (P1) | 17 | Not Started |
| 5 | User Story 3 - Browse Photos (P1) | 17 | Not Started |
| 6 | User Story 4 - Navigate Back (P2) | 8 | Not Started |
| 7 | Polish & Cross-Cutting | 17 | Not Started |
| | **TOTAL** | **90** | **Ready to Start** |

---

## Next Steps

1. ✅ Review this task list for completeness
2. ✅ Identify team members for parallel work
3. ✅ Start with Phase 1 Setup (T001-T003)
4. ✅ Follow TDD: Write tests FIRST
5. ✅ Mark tasks complete only when tests pass
6. ✅ Advance to Phase 2 once Phase 1 is complete
7. ✅ Use Phases 3-5 for MVP delivery (core features)
8. ✅ Add Phase 6-7 for production readiness

**Ready to begin implementation! 🚀**
