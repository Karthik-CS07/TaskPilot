# Testing Documentation — TaskPilot AI

## 1. Introduction

This document defines the manual test plan for **TaskPilot AI** (*Plan Smarter. Work Faster. Achieve More.*). Its purpose is to verify core user workflows, authorization boundaries, data persistence in MongoDB, and Google Gemini AI integrations across the full-stack application before technical evaluation.

---

## 2. Testing Environment

| Component | Configuration |
| :--- | :--- |
| **Frontend** | React 19 and Vite |
| **Backend** | Node.js and Express 5 |
| **Database** | MongoDB (Mongoose ODM) |
| **AI** | Google Gemini API (`@google/genai`) |
| **Browser** | To be recorded during manual execution |
| **Frontend URL** | `http://localhost:5173` |
| **Backend URL** | `http://localhost:5000` (Health check: `GET /api/health`) |

---

## 3. Testing Scope

Manual test coverage includes the following implemented modules:

- **Authentication & Session Handling:** User registration, login, invalid credential rejection, logout, and HTTP-only JWT cookie persistence (`taskpilot_token`).
- **Protected Route Access:** `ProtectedRoute` and `GuestRoute` navigation rules and backend `protect` middleware enforcement.
- **Project Management:** Creating, viewing, editing, deleting projects, date validation, and adding members by email.
- **Task Management:** Creating, editing, viewing task details, toggling subtasks, posting comments, and deleting tasks.
- **Status, Priority & Kanban Board:** Priority/status updates and drag-and-drop transitions across **To Do**, **In Progress**, and **Completed** columns.
- **Task Search & Filtering:** Searching by title, global navbar search, filtering by project/status/priority, and sorting.
- **Gemini AI Features:** Task decomposition (`/api/ai/breakdown`) and reviewing, editing, and saving generated subtasks to a project (`/api/ai/save-tasks`).

---

## 4. Test Case Summary

| Test Case ID | Test Scenario | Expected Outcome | Status |
| :--- | :--- | :--- | :--- |
| **TC-01** | User registration and automatic login | Account created (`role: user`), cookie set, redirected to `/dashboard` | Not Run |
| **TC-02** | User login with valid credentials | Authenticated session established and persisted across refresh | Not Run |
| **TC-03** | Invalid login credentials and validation | Client errors shown; server returns `401` on wrong password | Not Run |
| **TC-04** | Project creation, details, edit, member invite, and deletion | Project CRUD and member addition persist; invalid dates blocked | Not Run |
| **TC-05** | Task creation, details, subtasks, comments, edit, and deletion | Task CRUD, subtask toggles, and comments persist in MongoDB | Not Run |
| **TC-06** | Task status and priority updates on list and Kanban board | Status/priority updates persist; `completedAt` set on completion | Not Run |
| **TC-07** | Task search, filtering, and sorting | Matching tasks returned accurately from `/api/tasks` | Not Run |
| **TC-08** | Gemini AI task breakdown generation | Structured subtasks rendered; empty prompts blocked | Not Run |
| **TC-09** | Reviewing, editing, and saving AI-generated subtasks | Selected edited subtasks saved to project; duplicates prevented | Not Run |
| **TC-10** | Protected route and API access control | Unauthenticated users redirected to `/login`; API returns `401` | Not Run |
| **TC-11** | Logout and post-logout session handling | Cookie cleared; protected pages redirect back to `/login` | Not Run |

---

## 5. Detailed Test Cases

### TC-01: User Registration and Automatic Login
- **Preconditions:** Backend and frontend servers are running; user is logged out.
- **Steps to Execute:**
  1. Navigate to `/register`.
  2. Enter a valid **Full name** (2–80 characters), unique **Email address**, **Password** (8+ characters with a letter and a number), and matching **Confirm password**.
  3. Toggle the password visibility icon to verify masking/unmasking.
  4. Click **Create Account**.
- **Expected Result:** Loading state appears, `POST /api/auth/register` returns `201` with an HTTP-only `taskpilot_token` cookie, a success toast appears, and the user is redirected to `/dashboard`.
- **Actual Result:** Not Run
- **Status:** Not Run

### TC-02: User Login with Valid Credentials
- **Preconditions:** A registered user account exists; user is logged out.
- **Steps to Execute:**
  1. Navigate to `/login`.
  2. Enter the registered **Email address** and **Password**.
  3. Click **Sign In**.
  4. Refresh the browser on `/dashboard`.
- **Expected Result:** `POST /api/auth/login` returns `200`, user redirects to `/dashboard` with their name shown in the welcome header and `Navbar`, and session persists on refresh via `GET /api/auth/me`.
- **Actual Result:** Not Run
- **Status:** Not Run

### TC-03: Invalid Login Credentials and Validation
- **Preconditions:** A registered user account exists; user is logged out.
- **Steps to Execute:**
  1. Navigate to `/login`.
  2. Submit an invalid email format (e.g., `invalid-email`) or empty password.
  3. Enter a valid email with an incorrect password and click **Sign In**.
- **Expected Result:** Client validation blocks malformed/empty fields with inline error text. For wrong password, `POST /api/auth/login` returns `401` (`"Invalid email or password."`) in `AlertBanner`, and the user stays on `/login`.
- **Actual Result:** Not Run
- **Status:** Not Run

### TC-04: Project Creation and Management
- **Preconditions:** User is logged in; a second registered user exists for member testing.
- **Steps to Execute:**
  1. Open **Projects** (`/projects`) and click **New Project**.
  2. Fill in **Project Name**, **Description**, **Status**, **Start Date**, and **Deadline** (`>= Start Date`), then click **Create Project**.
  3. Click the project card title to open `/projects/:id`.
  4. Click **Edit Project**, update the description, and click **Save Changes**.
  5. Submit the second user's email in **Add Member by Email**.
  6. Attempt to save a **Deadline** earlier than **Start Date**.
  7. Return to `/projects`, click the delete icon on the project, and confirm in `ConfirmDialog`.
- **Expected Result:** Project creation (`201`), edit (`200`), and member invite (`200`) persist on reload. `Deadline < Start Date` is rejected. Confirming deletion removes the project and its tasks/comments (`200`).
- **Actual Result:** Not Run
- **Status:** Not Run

### TC-05: Task Creation and Management
- **Preconditions:** User is logged in and has at least one project.
- **Steps to Execute:**
  1. Open **My Tasks** (`/tasks`) and click **New Task**.
  2. Enter **Task Title**, **Description**, **Project**, **Assign To**, **Priority**, **Status**, **Due Date**, **Est. Hours**, **Tags**, and a **Subtask**, then click **Create Task**.
  3. Click the task title to open `TaskDetailModal`.
  4. Toggle the subtask checkbox and post a comment using **Post**.
  5. Click **Edit Task**, update the title, and click **Save Changes**.
  6. Click the task's delete icon and confirm in `ConfirmDialog`.
- **Expected Result:** Task creation (`201`), subtask toggle (`PUT /api/tasks/:id`), comment post (`POST /api/tasks/:id/comments`), task edit (`200`), and deletion (`200`) succeed and persist across page reloads.
- **Actual Result:** Not Run
- **Status:** Not Run

### TC-06: Task Status and Priority Updates (List & Kanban Board)
- **Preconditions:** User is logged in and at least one task is in **To Do**.
- **Steps to Execute:**
  1. Open **My Tasks** (`/tasks`), edit a task to set **Priority** to `High` or `Urgent`, and save.
  2. Open **Kanban Board** (`/kanban`).
  3. Drag the task from **To Do** to **Completed** (or change its status dropdown to `Completed`).
  4. Refresh `/kanban`, then check **Dashboard** (`/dashboard`) and **Analytics** (`/analytics`).
- **Expected Result:** `PATCH /api/tasks/:id/status` persists `completed` and sets `completedAt`. Task stays in **Completed** after refresh, and Dashboard/Analytics completion counts update. Failed updates revert the card and show an error alert.
- **Actual Result:** Not Run
- **Status:** Not Run

### TC-07: Task Search, Filtering, and Sorting
- **Preconditions:** Multiple tasks exist across different statuses, priorities, and due dates.
- **Steps to Execute:**
  1. On **My Tasks** (`/tasks`), type a keyword into **Search task title...**.
  2. Clear search and apply **Project**, **Status**, and **Priority** dropdown filters.
  3. Switch **Sort tasks** between **Due Date (Soonest)** and **Newest First**.
  4. Enter a keyword in the top `Navbar` **Global task search** bar and press Enter.
- **Expected Result:** Task list updates accurately via `GET /api/tasks` query parameters. Global search navigates to `/tasks?search=...` with matching items, or shows `EmptyState` if none match.
- **Actual Result:** Not Run
- **Status:** Not Run

### TC-08: Gemini AI Task Breakdown
- **Preconditions:** User is logged in; `GEMINI_API_KEY` is configured in `server/.env`.
- **Steps to Execute:**
  1. Open **AI Assistant** (`/ai-assistant`) on the **Task Breakdown** tab.
  2. Click **Generate Subtasks** with an empty prompt.
  3. Enter a goal description, select a **Target Deadline**, **Complexity** (`High`), and **Subtask Count** (`6 subtasks`), then click **Generate Subtasks**.
- **Expected Result:** Empty prompt shows a validation error without calling Gemini. Valid submission displays a loading state, calls `POST /api/ai/breakdown`, and renders `GeneratedSubtaskCard` items with sequence numbers, priorities, descriptions, and estimated hours.
- **Actual Result:** Not Run
- **Status:** Not Run

### TC-09: Reviewing, Editing, and Saving AI-Generated Subtasks
- **Preconditions:** Generated subtasks from **TC-08** are displayed; at least one project exists.
- **Steps to Execute:**
  1. Click the edit icon on one `GeneratedSubtaskCard`, modify its title, priority, or estimated hours, and click **Apply Edit**.
  2. Uncheck at least one subtask so only selected items remain checked.
  3. Select a project in **Save to:** and click **Approve & Save**.
  4. Open **My Tasks** (`/tasks`) or **Kanban Board** (`/kanban`) to inspect saved records.
  5. Try saving the same subtask title to the same project again.
- **Expected Result:** Only checked subtasks are saved via `POST /api/ai/save-tasks` with `createdBy` set to the logged-in user and tag `ai-planned`. Saved tasks appear on `/tasks` and `/kanban`; duplicate titles are blocked with `409`.
- **Actual Result:** Not Run
- **Status:** Not Run

### TC-10: Protected Route Access Control
- **Preconditions:** Servers are running.
- **Steps to Execute:**
  1. While logged out, visit `/dashboard`, `/tasks`, `/projects`, `/kanban`, `/ai-assistant`, `/analytics`, `/team`, and `/settings` directly.
  2. While logged out, send an unauthenticated request to `GET /api/projects` or `POST /api/ai/breakdown`.
  3. Log in, then navigate directly to `/login` and `/register`.
- **Expected Result:** Unauthenticated page visits redirect to `/login` (`ProtectedRoute`). Unauthenticated API calls return `401`. Authenticated visits to `/login` or `/register` redirect to `/dashboard` (`GuestRoute`).
- **Actual Result:** Not Run
- **Status:** Not Run

### TC-11: Logout and Post-Logout Session Handling
- **Preconditions:** User is logged in.
- **Steps to Execute:**
  1. Click **Logout** from the `Navbar` profile dropdown or **Settings** (`/settings`).
  2. Confirm redirection to `/login`.
  3. Click browser **Back** or navigate directly to `/dashboard` and `/tasks`.
- **Expected Result:** `POST /api/auth/logout` clears the `taskpilot_token` cookie (`200`), displays `"Logged out successfully."`, clears `AuthContext`, and subsequent visits to protected pages redirect to `/login`.
- **Actual Result:** Not Run
- **Status:** Not Run

---

## 6. Validation and Error Handling

### Frontend Validation
- **Auth & Profile Forms:** `LoginPage`, `RegisterPage`, and `SettingsPage` validate required fields, email format, password strength (8+ characters with a letter and number), password confirmation match, name length (`2–80`), and `http://`/`https://` avatar URLs.
- **Project & Task Modals:** `ProjectModal` and `TaskModal` require non-empty titles, enforce `estimatedHours >= 0`, and reject `deadline < startDate`.
- **AI Assistant:** `AIAssistantPage` requires prompts of at least 3 characters, `availableHours` between `0.5` and `24`, a target project before saving, and disables submit buttons while requests are in flight.
- **UI Feedback:** Errors and confirmations surface via `AlertBanner`, `NotificationToast`, `LoadingSpinner`, `ConfirmDialog`, and Kanban column rollback on failed status updates.

### Backend Validation and Error Handling
- **Input Validators (`server/validators/`):** Dedicated middleware validates auth, project, task, comment, and AI payloads (types, enums, string lengths, dates, and ObjectIds) before controllers run.
- **Route & Access Guards:** `validateObjectId` rejects invalid MongoDB IDs (`400`), `protect` verifies JWT cookies (`401`), and service checks enforce project ownership/membership (`403`).
- **Centralized Error Handler (`server/app.js`):** Formats malformed JSON (`400`), Mongoose `CastError` (`400`), duplicate key `11000` (`409`), `ValidationError` (`400`), `ApiError`, and sanitized `500` responses.
- **AI Reliability (`server/services/aiService.js`):** Maps missing `GEMINI_API_KEY` (`503`), rate limits (`429`), timeouts (`504`), network failures (`503`), and invalid JSON (`502`), while clamping/validating all AI output fields.

---

## 7. Testing Summary

This test plan covers **11 manual test cases** across 6 core functional areas: authentication and session control, project management, task management, Kanban workflow, search/filtering, and Gemini AI task planning. All 11 test cases are currently marked **`Not Run`** and await manual execution and result logging.

---

## 8. Conclusion

The structured test suite in this document provides clear, repeatable steps to validate **TaskPilot AI** from user onboarding through AI-assisted task persistence. Once executed against the running local servers, the recorded outcomes will confirm functional correctness, input validation, and authorization integrity for technical assessment review.
