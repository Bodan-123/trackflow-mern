# TrackFlow — Job Application Tracker

TrackFlow is a full-stack **MERN** web application that helps students and job seekers organize internship and job applications, monitor interview progress, and stay on top of follow-up dates from a single dashboard.

## Problem Statement

When applying to dozens of companies across different job boards, applications, interview notes, and follow-up dates quickly get scattered across spreadsheets and emails. TrackFlow solves this by centralizing every application with structured status tracking, quick search/filtering, follow-up reminders, and live summary metrics backed by MongoDB.

## Features & Workflows

- **Full CRUD Operations:** Add, view, edit, and delete job applications with confirmation dialogs.
- **Inline Status Pipeline:** Move applications across `Saved`, `Applied`, `Interview`, `Offer`, and `Rejected` directly from each card.
- **Dashboard Metrics:** Live server-calculated totals, interview count, offers received, response rate (%), and upcoming follow-ups (next 7 days).
- **Search, Filter & Sort:** Filter by status pills, priority (`Low`/`Medium`/`High`), work mode (`Remote`/`Hybrid`/`Onsite`), debounced keyword search (company, role, location, notes), and sort order (`newest`, `oldest`, company A–Z/Z–A, follow-up date).
- **CSV Export:** Download the currently filtered applications as a `.csv` file with RFC-4180-compliant escaping for commas, quotes, and newlines (disabled automatically when no results are shown).
- **Follow-up Alerts:** Visual badges highlighting overdue follow-ups, today's follow-ups, and upcoming ones within 7 days.
- **Validation & Error Handling:** Both client-side form validation and server-side **Zod** + **Mongoose** schema validation with centralized error middleware returning consistent JSON responses (`400`, `404`, `409`, `500`).
- **Responsive UI States:** Loading skeletons, empty states, friendly offline/API error banner with retry button, and toast notifications.

## Technologies Used

| Layer | Technology |
|---|---|
| Frontend | React.js 18, Vite 6, Lucide Icons, Custom Responsive CSS |
| Backend | Node.js (ESM), Express.js 4, Zod, CORS, dotenv |
| Database | MongoDB (Atlas or local), Mongoose 8 |
| Testing | Node.js built-in test runner (`node:test`), `node:assert`, Supertest |
| AI Dev Tool | Code0 VS Code Extension (`frigga.code0`) |

## Application Architecture

```text
frigga-cloud/
├── client/                          # React + Vite frontend
│   ├── src/
│   │   ├── api/applications.js      # Centralized Fetch API wrapper + ApiError class
│   │   ├── components/
│   │   │   ├── ApplicationCard.jsx  # Card view with inline status & follow-up badge
│   │   │   ├── ApplicationModal.jsx # Create/Edit modal with client + server error display
│   │   │   ├── ConfirmDialog.jsx    # Delete confirmation modal
│   │   │   ├── FilterBar.jsx        # Status pills, search, priority/mode/sort filters
│   │   │   └── StatsGrid.jsx        # Dashboard KPI summary cards
│   │   ├── utils/constants.js       # Shared options & date/follow-up helpers
│   │   ├── App.jsx                  # State orchestration & data loading
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   ├── vite.config.js               # Dev proxy (/api -> http://localhost:5000)
│   └── package.json
├── server/                          # Node.js + Express + MongoDB backend
│   ├── src/
│   │   ├── config/db.js             # Mongoose connection helper
│   │   ├── models/Application.js    # Mongoose schema, constraints & indexes
│   │   ├── validators/              # Zod schemas for create, update & list queries
│   │   ├── middleware/              # validate.js, errorHandler.js, notFound
│   │   ├── controllers/             # Business logic & MongoDB aggregation
│   │   ├── routes/                  # Express router (/stats registered before /:id)
│   │   ├── utils/                   # AppError.js, asyncHandler.js
│   │   ├── scripts/seed.js          # Optional sample data seeder
│   │   ├── app.js                   # Express app factory (testable without listening)
│   │   └── server.js                # Entry point with graceful shutdown
│   ├── tests/applications.test.js   # API validation & error-handling tests
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

### Request Flow

```text
React UI -> client/src/api/applications.js -> Express Router -> Zod validate()
         -> Controller (asyncHandler) -> Mongoose Model -> MongoDB
         -> Centralized JSON Response (or errorHandler -> consistent { success: false, message })
```

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service and MongoDB connection health check |
| `GET` | `/api/applications` | List applications (`status`, `priority`, `workMode`, `search`, `sort` query params) |
| `GET` | `/api/applications/stats` | Aggregated counts by status, response rate, and upcoming follow-ups |
| `GET` | `/api/applications/:id` | Fetch a single application by ObjectId |
| `POST` | `/api/applications` | Create a new application (`201 Created`) |
| `PATCH` | `/api/applications/:id` | Partially update an application (`200 OK`) |
| `DELETE` | `/api/applications/:id` | Delete an application (`200 OK`) |

## Setup & Installation

### Prerequisites
- Node.js 18+ (tested on v24)
- npm
- MongoDB Atlas connection string **or** local MongoDB instance

### 1. Clone the repository
```bash
git clone https://github.com/Bodan-123/trackflow-mern.git
cd frigga-cloud
```

### 2. Configure environment variables

Create `server/.env` from `server/.env.example`:
```bash
cp server/.env.example server/.env
```
Update `MONGO_URI` in `server/.env` with your MongoDB Atlas URI or local MongoDB URI:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/trackflow
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Create `client/.env` from `client/.env.example` (optional in local dev since Vite proxies `/api`):
```bash
cp client/.env.example client/.env
```

### 3. Install dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 4. (Optional) Seed sample data
```bash
cd server
npm run seed
```
Use `npm run seed -- --reset` to replace existing records with fresh sample data.

## Running the Application

Start both servers in separate terminals:

**Backend (port 5000):**
```bash
cd server
npm run dev
```

**Frontend (port 5173):**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser. Verify the API at `http://localhost:5000/api/health`.

## Running Tests & Production Build

```bash
# Backend API validation & unit tests (no live DB required)
cd server
npm test

# Frontend production build check
cd client
npm run build
```

## Screenshots / Demo

### Dashboard & Application Cards
![TrackFlow Dashboard](docs/screenshots/dashboard.png)

### Add / Edit Application Modal
![Add Job Application Modal](docs/screenshots/modal.png)

### Live Search & Filtering
![Filtered Search Results](docs/screenshots/filtered.png)

## Known Limitations & Future Improvements

- **Single-user workspace (no authentication):** TrackFlow currently does not include user accounts or JWT auth so reviewers can test all workflows immediately. Adding authentication (`bcryptjs` + JWT or session cookies) with per-user data scoping is the logical next step.
- **No pagination yet:** All matching applications are returned in one query; adding cursor/page pagination would improve scalability for thousands of entries.
- **Manual follow-up tracking:** Follow-up reminders are visual inside the dashboard (no email/push notifications).
- **Automated test scope:** Automated tests currently cover health checks, Zod validation, malformed JSON, invalid ObjectIds, and error middleware. Adding full MongoDB CRUD integration tests (e.g., via `mongodb-memory-server`) and React component tests would strengthen coverage further.

## AI Development Experience (Code0)

During development, the **Code0 VS Code Extension** (`frigga.code0`) was used across **4 specific engineering tasks** — initially connected via OpenRouter's free tier (Tasks 1–2) and then switched to GitHub Copilot CLI inside Code0 (Tasks 3–4) after reaching OpenRouter's 50 requests/day limit.

### Task 1: Review & Fix Date Mutation Bug in `getApplicationStats`
- **File:** `server/src/controllers/applicationController.js`
- **Provider:** Code0 (OpenRouter free tier)
- **How Code0 helped:** Reviewed the MongoDB aggregation pipeline and flagged the `Date` mutation in `new Date(now.setHours(0, 0, 0, 0))` inside the 7-day follow-up query, replacing it with an immutable `startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())`.
- **Independent verification:** Inspected the diff line-by-line to confirm `now` and `nextWeek` stayed intact, checked `/api/applications/stats` output (`6` total, `4` upcoming follow-ups, `80%` response rate), and verified all backend tests passed.
- **Outcome:** Clean, side-effect-free date range calculation for upcoming follow-up metrics.

### Task 2: Add Filtered CSV Export Feature
- **Files:** `client/src/components/FilterBar.jsx`, `client/src/App.jsx`
- **Provider:** Code0 (OpenRouter free tier)
- **How Code0 helped:** Generated the `handleExportCsv` callback, `escapeCsv` helper, and **Export CSV** button wired to the currently filtered `applications` array with `disabled={applications.length === 0}`.
- **Independent verification & fixes:** Reviewing the diff revealed two issues that were fixed before committing:
  1. In `escapeCsv`, the regex `/[,\"\\n\\r]/` double-escaped backslashes (matching literal `\n`/`\r` instead of newline characters). Fixed to `/[,"\n\r]/` with clean template-string quoting.
  2. Replaced a malformed custom inline SVG triangle icon with `Download` from `lucide-react`, matched existing button styles (`btn btn--secondary btn--sm`), and added a default prop `applications = []`.
- **Outcome:** Reliable CSV export for the active filter/search view that passes `vite build` cleanly.

### Task 3: Expand Automated Backend Validation Tests
- **File:** `server/tests/applications.test.js`
- **Provider:** Code0 (GitHub Copilot CLI)
- **How Code0 helped:** Added 3 targeted tests matching the existing `node:test` + `assert/strict` + Supertest style:
  1. `PATCH /api/applications/:id` rejecting an invalid ObjectId with `400`
  2. `POST /api/applications` rejecting `notes` longer than 2000 characters with `400`
  3. `updateApplicationSchema` rejecting an invalid `jobUrl`
- **Independent verification:** Reviewed the diff to confirm no unrelated files were modified and ran `npm --prefix server test` — all **16/16 tests passed (0 fail)**.
- **Outcome:** Stronger regression coverage across route validation, ObjectId checks, and schema constraints.

### Task 4: Harden Centralized Error-Handling Middleware
- **File:** `server/src/middleware/errorHandler.js`
- **Provider:** Code0 (GitHub Copilot CLI)
- **How Code0 helped:** Reviewed error branches and applied two minimal improvements:
  1. Mapped CORS rejection errors (`"not allowed by CORS"`) to HTTP **`403`** instead of falling through to `500`.
  2. Added `err.keyValue` fallback when formatting MongoDB duplicate-key (`11000`) error fields (`err.keyPattern || err.keyValue || {}`).
- **Independent verification:** Audited the diff to confirm existing `SyntaxError`, `CastError`, and `ValidationError` handlers stayed intact, and re-ran `npm --prefix server test` (**16/16 passed**).
- **Outcome:** Consistent JSON error responses with accurate HTTP status codes across all error paths.

*(Additional manual debugging: added a targeted DNS fallback in `server/src/config/db.js` for Windows/ISP `querySrv ECONNREFUSED` when connecting to MongoDB Atlas, and fixed a `.input`/`.search-input` padding specificity overlap spotted while reviewing `docs/screenshots/dashboard.png`.)*

## Author

**Bodan Kanike**
- GitHub: https://github.com/Bodan-123
- Assessment: Frigga Cloud — Software Developer Intern
