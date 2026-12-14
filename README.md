# EcoTrack — Smart Waste Management Tracker

**Tagline:** *Cleaner Cities, Better Tomorrow.*

EcoTrack is a full-stack waste issue reporting, tracking, and municipal resolution analytics platform built as a four-member college software engineering project.

---

## Project Overview

EcoTrack enables residents, students, and facility staff to report waste issues with automatic tracking IDs and optional photo evidence, while giving sanitation coordinators real-time visibility into collection progress, waste hotspots, and resolution metrics.

## Problem Statement

Municipal and campus waste complaints are often reported through fragmented channels (phone calls, messaging apps, or paper logs), leading to missed pickups, lack of transparency for reporters, and poor visibility into recurring waste hotspots.

## Objectives

1. Provide a structured, validated intake form for reporting waste issues with automatic tracking IDs.
2. Offer real-time search, filtering, and status progression tracking (`Pending` → `In Progress` → `Resolved`).
3. Compute live operational metrics and area-wise hotspot alerts directly from persistent storage.
4. Support clean Git/GitHub team collaboration with automated pre-commit quality checks and CI verification.

---

## Features

- **Environmental Dashboard:** Total, Pending, In-Progress, and Resolved counts, resolution rate percentage, waste category distribution chart, monthly reporting trends chart, area-wise statistics, and recent reports table.
- **Report Waste Issue:** Full validation (frontend & backend), 7 waste categories, priority levels, optional image upload (up to 5 MB), submission date, and auto-generated tracking ID (`ECO-YYYY-XXXXXX`).
- **Track Reports:** Search by tracking ID, title, or location; filter by category, priority, and status; detailed modal with 3-step status progression, resolution notes, and timestamps.
- **Waste Hotspots:** Ranks areas by report volume, highlights locations requiring urgent attention, and visualizes open vs. resolved counts per zone.
- **Admin Management (Local Demo):** Inline status updates, full report editing, resolution notes, deletion with confirmation modal, and live collection statistics.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, Lucide React, Recharts, Responsive CSS |
| Backend | Node.js, Express 5, Multer, CORS |
| Database | SQLite (`node:sqlite` built-in `DatabaseSync`) |
| Testing | Node.js built-in test runner (`node:test`) & `node:assert/strict` |
| Quality & CI | ESLint, Git Pre-commit Hook (`.githooks/pre-commit`), GitHub Actions |

---

## Project Architecture

```text
┌─────────────────────────┐      HTTP / JSON / Multipart      ┌──────────────────────────┐
│  React + Vite Frontend  │  ──────────────────────────────▶  │  Express 5 REST API      │
│  (localhost:5173)       │  ◀──────────────────────────────  │  (localhost:5001)        │
└─────────────────────────┘     Vite /api & /uploads proxy    └────────────┬─────────────┘
                                                                           │ Parameterized SQL
                                                                           ▼
                                                              ┌──────────────────────────┐
                                                              │  SQLite (ecotrack.db)    │
                                                              │  + Local /uploads files  │
                                                              └──────────────────────────┘
```

---

## Folder Structure

```text
smart-waste-management/
├── .github/
│   └── workflows/
│       └── ci.yml                  # GitHub Actions CI pipeline
├── .githooks/
│   └── pre-commit                  # Version-controlled Git pre-commit hook
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── reports.js          # CRUD + image upload endpoints
│   │   │   └── stats.js            # Real-time DB analytics endpoints
│   │   ├── app.js                  # Express app factory
│   │   ├── constants.js            # Canonical categories, priorities, statuses
│   │   ├── db.js                   # SQLite schema & initialization
│   │   ├── seed.js                 # Optional sample data seeder
│   │   ├── server.js               # HTTP server entrypoint
│   │   └── validation.js           # Request payload validation
│   ├── tests/
│   │   └── api.test.js             # Isolated DB automated API & validation tests
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   │   ├── api/client.js           # API client wrapper
│   │   ├── components/             # Dashboard, ReportForm, Track, Hotspots, Admin
│   │   ├── integration/
│   │   │   └── moduleRegistry.js   # Safe discovery for teammate modules
│   │   ├── App.jsx
│   │   ├── constants.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── .env.example
├── .gitignore
├── package.json                    # Root developer workflow scripts
└── README.md
```

---

## Team Details

| Role / Assignment | Branch | Expected Module | Team Member |
| --- | --- | --- | --- |
| Project Setup, Backend, Core App & CI | `feature/project-setup` | Core app & API | *(Team Member 1 — Repository Lead)* |
| Report Issue Module | `feature/report-issue` | `frontend/src/modules/reportIssue.mjs` | *(Team Member 2 — TBD)* |
| Status Tracking Module | `feature/status-tracking` | `frontend/src/modules/statusTracking.mjs` | *(Team Member 3 — TBD)* |
| Admin Dashboard Module | `feature/admin-dashboard` | `frontend/src/modules/dashboard.mjs` | *(Team Member 4 — TBD)* |

---

## Installation & Execution

### Prerequisites

- **Node.js 22.13+ / 24+ / 26+** (required for built-in `node:sqlite`)
- **npm 10+**

### 1. Install all dependencies

```bash
npm run install:all
```

### 2. (Optional) Seed sample demonstration data

```bash
npm run seed
```

### 3. Start frontend and backend together

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5001`

### Individual Commands

| Command | Description |
| --- | --- |
| `npm run dev:backend` | Start Express API with `--watch` on port 5001 |
| `npm run dev:frontend` | Start Vite dev server on port 5173 |
| `npm run lint` | Run ESLint across `frontend/` |
| `npm test` | Run backend automated tests with isolated temp SQLite DB |
| `npm run build` | Build production React bundle into `frontend/dist` |
| `npm run seed` | Insert sample waste reports into local SQLite DB |

---

## API Documentation

Base URL: `http://localhost:5001/api`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Returns API & SQLite connection status |
| `GET` | `/reports` | List reports; supports `?search=`, `?category=`, `?priority=`, `?status=` |
| `POST` | `/reports` | Create a report (JSON or `multipart/form-data` with optional `image`) |
| `GET` | `/reports/:id` | Retrieve a report by numeric `id` or `tracking_id` |
| `PATCH` | `/reports/:id` | Update status, priority, details, or `resolution_notes` |
| `DELETE` | `/reports/:id` | Delete a report and any attached image file |
| `GET` | `/stats` | Computed summary KPIs, category counts, monthly trends, area hotspots, recent reports |

---

## Database Information

- **Engine:** SQLite via Node.js built-in `node:sqlite` (`DatabaseSync`) with WAL mode enabled.
- **Default File:** `backend/data/ecotrack.db` (auto-created on startup, excluded from Git).
- **Table `reports`:** Stores `id`, `tracking_id` (unique), `reporter_name`, `title`, `category`, `location`, `description`, `priority`, `status`, `image_url`, `resolution_notes`, `submitted_at`, `created_at`, `updated_at`.
- All queries use parameterized placeholders (`?`) to prevent SQL injection.

---

## Git Workflow & Collaboration

### Branch Strategy

- `main`: Protected integration branch; receives changes only via reviewed Pull Requests.
- `feature/project-setup`: Core full-stack scaffold, backend API, core UI, hooks, and CI.
- `feature/report-issue`: Teammate branch for `frontend/src/modules/reportIssue.mjs`.
- `feature/status-tracking`: Teammate branch for `frontend/src/modules/statusTracking.mjs`.
- `feature/admin-dashboard`: Teammate branch for `frontend/src/modules/dashboard.mjs`.

### Pull Request Review Process

1. Create or work on your assigned `feature/*` branch.
2. Ensure pre-commit checks pass locally (`git diff --cached --check` and ESLint).
3. Push your feature branch and open a Pull Request targeting `main`.
4. Confirm GitHub Actions CI (`Lint, Test, and Build`) passes.
5. Complete peer review before merging into `main`.

### Pre-Commit Hook Setup (Required for All Teammates)

Run this once after cloning the repository:

```bash
git config core.hooksPath .githooks
```

The `.githooks/pre-commit` script blocks staged trailing whitespace (`git diff --cached --check`) and runs `npm --prefix frontend run lint` before allowing a commit.

### GitHub Actions CI

`.github/workflows/ci.yml` runs automatically on every `push` to any branch and on every `pull_request`:
1. Checks out the code and sets up Node.js 24.
2. Installs dependencies via `npm ci` in both `backend/` and `frontend/`.
3. Runs `npm --prefix frontend run lint`.
4. Runs `npm --prefix backend test`.
5. Runs `npm --prefix frontend run build`.

---

## Testing Instructions

Run the automated test suite:

```bash
npm test
```

Tests run against an isolated temporary SQLite database in the OS temp directory (never touching `backend/data/ecotrack.db`) and verify:
- Waste report input validation and error responses (`400`)
- Report creation and auto-generated tracking IDs (`201`)
- Retrieval by numeric ID, tracking ID, and search/filter queries
- Status updates and resolution notes (`PATCH`)
- Real-time dashboard and hotspot calculations (`GET /api/stats`)
- Deletion and `404` handling

---

## Known Limitations

- **Unauthenticated Admin Panel:** The Admin Management view is a local demonstration interface and is not protected by user authentication or role-based access control.
- **Local File Storage:** Uploaded images are stored on local disk (`backend/uploads/`) rather than cloud object storage.
- **Teammate Modules Pending Merge:** `frontend/src/modules/reportIssue.mjs`, `statusTracking.mjs`, and `dashboard.mjs` are not yet present on `feature/project-setup`; `frontend/src/integration/moduleRegistry.js` safely discovers them once their PRs are merged.
