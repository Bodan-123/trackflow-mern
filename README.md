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
git clone <YOUR_GITHUB_REPO_URL>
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

During development, the **Code0 VS Code Extension** (`frigga.code0`, connected via OpenRouter's free tier) was used for code review, bug analysis, and feature implementation.

### Task 1: Review & Fix Date Mutation Bug in `getApplicationStats`
- **File:** `server/src/controllers/applicationController.js`
- **How Code0 helped:** Reviewed the MongoDB aggregation pipeline and identified the `Date` mutation in `new Date(now.setHours(0, 0, 0, 0))` inside the 7-day follow-up query, replacing it with an immutable `startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())`.
- **Independent verification:** Inspected the diff line-by-line to ensure `now` and `nextWeek` remained intact, confirmed the live `/api/applications/stats` endpoint returned valid counts (`6` total, `4` upcoming follow-ups, `80%` response rate), and verified backend tests still passed.
- **Outcome:** Clean, side-effect-free date range calculation for upcoming follow-ups.

### Task 2: Add Filtered CSV Export Feature
- **Files:** `client/src/components/FilterBar.jsx`, `client/src/App.jsx`
- **How Code0 helped:** Generated the `handleExportCsv` callback, `escapeCsv` helper, and the **Export CSV** button wired to the currently filtered `applications` array with `disabled={applications.length === 0}`.
- **Independent verification & fixes:** Reviewing the generated diff revealed two issues that were fixed before shipping:
  1. In `escapeCsv`, the regex `/[,\"\\n\\r]/` escaped backslashes twice (matching literal `\n`/`\r` instead of newline characters). Fixed to `/[,"\n\r]/` with clean template-string quoting.
  2. Code0 rendered a custom inline SVG triangle icon instead of using the project's icon library (`lucide-react`). Replaced it with the `Download` icon from `lucide-react`, matched button styling (`btn btn--secondary btn--sm`), and added a default prop `applications = []`.
- **Outcome:** Reliable CSV export for the active filter/search view that passes the Vite production build cleanly.

### Task 3: Codebase Analysis & Provider Rate Limit Handling
- **How Code0 helped:** Used CodeZero's repository-aware analysis and chat workflow during development before reaching OpenRouter's daily free-tier limit (50 requests/day, `51/50` used).
- **Independent verification & remaining work:** Rather than pausing or skipping verification, completed the remaining checks manually:
  - Added a targeted DNS fallback in `server/src/config/db.js` to resolve a Windows/ISP `querySrv ECONNREFUSED` issue when connecting to MongoDB Atlas (`mongodb+srv://`).
  - Fixed a CSS specificity overlap caught while reviewing the dashboard screenshot (`.input` padding overriding `.search-input` left padding in `client/src/styles.css`).
  - Verified all automated backend tests (`npm --prefix server test`) and frontend production build (`npm --prefix client run build`).
- **Outcome:** Fully verified end-to-end MERN application with accurate documentation of what Code0 contributed and what required manual review and correction.

## Author

**Bodan Kanike**
- GitHub: `<YOUR_GITHUB_PROFILE_URL>`
- Assessment: Frigga Cloud — Software Developer Intern
