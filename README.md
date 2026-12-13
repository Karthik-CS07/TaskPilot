# TaskPilot AI – Plan Smarter. Work Faster. Achieve More.

## About the Project

**TaskPilot AI** is a full-stack MERN task and productivity management platform designed for individuals and teams to organize projects, track deadlines, collaborate on deliverables, and plan work with AI assistance.

Managing multi-step projects often breaks down when large goals stay vague, priorities shift without visibility, and tasks live separately from team discussions and progress tracking. TaskPilot AI brings project organization, Kanban workflow tracking, activity auditing, analytics, and Gemini-powered task planning into a unified web application backed by MongoDB.

---

## Key Features

- **Authentication & Account Management:**
  - User registration, login, logout, and profile updates (`name` and `avatar` URL) backed by `bcryptjs` password hashing and HTTP-only JWT cookies (`taskpilot_token`).
  - Protected frontend routes (`ProtectedRoute`) and guest-only auth redirects (`GuestRoute`) managed through React `AuthContext`.
- **Project Management:**
  - Create, view, edit, and delete projects with status tracking (`active`, `completed`, `archived`), start dates, and deadlines.
  - Owner-restricted project edits, deletions, and member invitations (`POST /api/projects/:id/members` by email or user ID).
  - Automatic project completion progress calculated from task statuses.
- **Task Creation & Management:**
  - Full task CRUD with descriptions, project association, team member assignment, due dates, estimated hours, tags, and interactive subtask checklists.
  - Search by title, filter by project/status/priority, sort by creation date or due date, paginate results, and export loaded tasks to CSV.
  - Task detail modal with subtask toggling and task comment threads (`GET`/`POST /api/tasks/:id/comments`).
- **Task Status, Priority & Kanban Board:**
  - Status workflow (`todo`, `in-progress`, `completed`) with automatic `completedAt` timestamp management on the backend.
  - Priority levels (`low`, `medium`, `high`, `urgent`) with dedicated quick-update endpoints.
  - Interactive three-column drag-and-drop Kanban board (`To Do`, `In Progress`, `Completed`) with status persistence and rollback on API failure.
- **Gemini AI Integration:**
  - **Task Decomposition (`POST /api/ai/breakdown`):** Breaks down a large goal into structured, prioritized, sequenced subtasks with time estimates, allowing users to review, edit, select, and save approved subtasks to a project (`POST /api/ai/save-tasks`) with duplicate prevention.
  - **Priority Advisor (`POST /api/ai/priority`):** Evaluates task metadata and returns a suggested priority, explanation, and recommended action without automatically altering saved records.
  - **Daily Work Planner (`POST /api/ai/daily-plan`):** Builds a time-boxed daily schedule strictly grounded in the user's real pending MongoDB tasks and available hours.
- **Dashboard, Analytics, Activity & Notifications:**
  - Dashboard overview with real-time KPI cards (Total, Completed, Pending, Overdue), weekly productivity trend chart, upcoming deadlines, priority tasks, and recent activity.
  - Dedicated Analytics page with Recharts visualizations for status distribution, priority distribution, project progress, and 7-day trends.
  - Team Workspace collaborator directory and activity timeline, plus an in-app notification bell with unread counts and mark-as-read support.

---

## Technology Stack

- **Frontend (`client/`):** React 19, Vite, JavaScript (ES Modules), Tailwind CSS v4 (`@tailwindcss/vite`), React Router DOM, Axios, Recharts, Lucide React.
- **Backend (`server/`):** Node.js, Express 5 (JavaScript ES Modules), `cors`, `dotenv`.
- **Database:** MongoDB Atlas / MongoDB with Mongoose ODM.
- **Authentication & Security:** `jsonwebtoken` (JWT stored in HTTP-only cookies), `bcryptjs` password hashing, credentialed CORS, and request/ObjectId validators.
- **AI Integration:** Official Google Gen AI SDK (`@google/genai`) running strictly on the Express backend.

---

## Project Architecture

TaskPilot AI follows a three-tier client–server architecture:

1. **React + Vite Client (`client/`):** Renders the landing page, auth views, and authenticated workspace pages inside `DashboardLayout`. Requests go through a centralized Axios instance (`client/src/services/api.js`) with `withCredentials: true` so HTTP-only authentication cookies are automatically sent with API calls.
2. **Express REST API (`server/`):** Receives requests at `/api/*`, parses cookies via `cookieParserMiddleware`, enforces authentication and role checks in `authMiddleware.js`, validates inputs in `validators/`, delegates business logic to `services/`, and returns consistent `{ success, message, data }` JSON payloads (with centralized error handling in `server/app.js`).
3. **MongoDB & Mongoose (`server/models/`):** Stores persistent users, projects, tasks, comments, activity logs, and notifications in MongoDB, connected at startup via `server/config/db.js`.
4. **Google Gemini API (`server/services/aiService.js`):** All Gemini AI calls run exclusively on the backend using `GEMINI_API_KEY` and strict `responseSchema` JSON outputs. AI responses are validated and sanitized on the server before being returned to the client or persisted as `Task` documents.

---

## Project Folder Structure

```text
TaskPilot/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ai/                 # GeneratedSubtaskCard
│   │   │   ├── common/             # Navbar, Sidebar, Modals, Badges, Guards, UI primitives
│   │   │   ├── dashboard/          # StatCard
│   │   │   ├── projects/           # ProjectCard, ProjectModal
│   │   │   └── tasks/              # TaskCard, TaskModal, TaskDetailModal, KanbanColumn
│   │   ├── context/                # AuthContext
│   │   ├── hooks/                  # useAuth
│   │   ├── layouts/                # DashboardLayout, PublicLayout
│   │   ├── pages/                  # Landing, Auth, Dashboard, Tasks, Projects, Kanban, AI, Analytics, Team, Settings
│   │   ├── services/               # api, auth, project, task, activity, notification, ai services
│   │   ├── utils/                  # formatters and CSV export helpers
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/                     # db.js, env.js
│   ├── controllers/                # activity, ai, auth, comment, health, notification, project, task
│   ├── middleware/                 # authMiddleware.js, validateObjectId.js
│   ├── models/                     # User, Project, Task, Comment, ActivityLog, Notification, index.js
│   ├── routes/                     # activity, ai, auth, health, notification, project, task routes
│   ├── services/                   # activity, ai, comment, notification, project, task services
│   ├── utils/                      # ApiError, apiResponse, cookies, jwt, validation
│   ├── validators/                 # ai, auth, comment, project, task validators
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── scripts/
│   └── dev.mjs                     # Starts both server and client dev processes
├── screenshots/                    # Repository review screenshots (CodeZero)
├── .gitignore
├── CODE0_USAGE.md                  # CodeZero exploration and code review documentation
├── package.json
└── README.md
```

---

## Database Design

TaskPilot AI uses six Mongoose models in `server/models/` connected via `ObjectId` references:

1. **User (`User.js`):** Stores `name`, unique lowercase `email`, hashed `password` (`select: false`, `bcryptjs` pre-save hook + `comparePassword()`), `avatar`, `role` (`user`, `teamAdmin`, `teamMember`), and timestamps.
2. **Project (`Project.js`):** Stores `name`, `description`, `owner` (`ObjectId` → `User`), `members` (array of `ObjectId` → `User`), `status` (`active`, `completed`, `archived`), `startDate`, `deadline` (validated `>= startDate`), and timestamps.
3. **Task (`Task.js`):** Stores `title`, `description`, `project` (`ObjectId` → `Project`), `createdBy` (`ObjectId` → `User`), `assignedTo` (optional `ObjectId` → `User`), `priority` (`low`, `medium`, `high`, `urgent`), `status` (`todo`, `in-progress`, `completed`), `dueDate`, `estimatedHours`, `tags`, embedded `subtasks` (`title`, `completed`), `completedAt`, and timestamps.
4. **Comment (`Comment.js`):** Links `task` (`ObjectId` → `Task`) and `user` (`ObjectId` → `User`) with `content` and `createdAt`.
5. **ActivityLog (`ActivityLog.js`):** Records audit events linking `user`, optional `project`, optional `task`, `action`, `details`, and `createdAt`.
6. **Notification (`Notification.js`):** Stores user notifications with `recipient` (`ObjectId` → `User`), `title`, `message`, `type`, `isRead`, and `createdAt`.

---

## Installation and Setup

### Prerequisites
- Node.js (v18+ recommended; built with Node.js v22)
- npm
- A MongoDB / MongoDB Atlas connection string
- A Google Gemini API key (for AI Assistant features)

### Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Karthik-CS07/TaskPilot.git
   cd TaskPilot
   ```

2. **Install dependencies for both frontend and backend:**
   ```bash
   npm run install:all
   ```
   Or install them separately:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

3. **Create local environment files** (do not commit `.env` files):
   - Create `server/.env` (based on `server/.env.example`)
   - Create `client/.env` (based on `client/.env.example`)

---

## Environment Variables

### Backend (`server/.env`)

Variables included in `server/.env.example`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Additional server variables read by the backend implementation (`server/app.js`, `server/utils/cookies.js`, `server/utils/jwt.js`, `server/services/aiService.js`):

```env
NODE_ENV=development
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-4-hydrogen
```

- `PORT`: Express HTTP server port (defaults to `5000`).
- `MONGODB_URI`: MongoDB connection string used by Mongoose (`server/config/db.js`).
- `JWT_SECRET` & `JWT_EXPIRES_IN`: Secret and expiration window (`7d` default) used to sign and verify JWTs.
- `CLIENT_URL`: Allowed CORS origin for credentialed requests from the React client (defaults to `http://localhost:5173`).
- `NODE_ENV`: Environment mode (`development` or `production`; controls cookie `secure`/`sameSite` settings).
- `GEMINI_API_KEY`: Server-only API key for `@google/genai`.
- `GEMINI_MODEL`: Optional model override (if omitted, `server/services/aiService.js` uses `DEFAULT_MODELS`: `gemini-4-hydrogen` with fallback to `gemini-3.5-flash-lite`).

### Frontend (`client/.env`)

Defined in `client/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

- `VITE_API_URL`: Base URL used by the Axios client (`client/src/services/api.js`).

---

## Running the Application

### Start Both Frontend and Backend Together (Root)
```bash
npm run dev
```

### Start Separately

**Backend (`server/`):**
```bash
cd server
npm run dev
```
*(Or `npm start` for non-watch mode; from root you can also run `npm run dev:server` or `npm run start:server`.)*

**Frontend (`client/`):**
```bash
cd client
npm run dev
```
*(In `client/package.json`: `npm run build` builds with Vite and `npm run preview` previews the build; from root you can also run `npm run dev:client`, `npm run build`, or `npm run lint`.)*

- Frontend URL: `http://localhost:5173`
- Backend health check: `http://localhost:5000/api/health`

---

## Screenshots

No TaskPilot AI application UI screenshots are currently present in the `screenshots/` folder (it currently contains only the CodeZero analysis screenshots referenced in [CODE0_USAGE.md](CODE0_USAGE.md)). Application screenshots can be added to `screenshots/` and linked here once captured.

---

## CodeZero Usage

I used **CodeZero** in VS Code (in read-only mode) to review the TaskPilot AI repository, analyze the overall MERN + Gemini architecture, audit the 29 backend REST endpoints, and inspect the six Mongoose database models and permission rules. Supporting screenshots and detailed notes are documented in [CODE0_USAGE.md](CODE0_USAGE.md).

---

## Current Limitations

- **Team Member Removal & Role Management:** Project owners can add existing users to a project via `POST /api/projects/:id/members`, but removing project members or changing workspace roles is not yet implemented in the backend API.
- **Notification Preferences:** The Settings page displays unread notification counts from `GET /api/notifications`, but persistent email/push notification preference toggles are not backed by an API endpoint.
- **AI Feature Configuration:** AI endpoints require a valid `GEMINI_API_KEY` in `server/.env` and live access to the Gemini API; without it, `/api/ai/*` returns a `503` configuration error.
- **Automated Test Suite:** No automated test runner script is configured in `server/package.json` or `client/package.json`.

---

## Future Enhancements

- Add backend and frontend support for removing project members and managing member roles.
- Persist user notification and workspace preferences in MongoDB.
- Add automated unit and integration tests for backend services and frontend components.
- Configure production deployment pipelines and environment hardening.

---

## Author

- **GitHub:** [Karthik-CS07](https://github.com/Karthik-CS07) ([TaskPilot Repository](https://github.com/Karthik-CS07/TaskPilot))
