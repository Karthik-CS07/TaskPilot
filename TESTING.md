# Testing Documentation

## Introduction

This document defines the manual test plan for TaskPilot AI (Plan Smarter. Work Faster. Achieve More.). It outlines test scenarios to verify user authentication, authorization rules, project and task management, Kanban persistence, search and filtering, and Google Gemini AI workflows before technical evaluation.

## Testing Environment

- Frontend: React 19 and Vite (http://localhost:5173)
- Backend: Node.js and Express 5 (http://localhost:5000, health endpoint at GET /api/health)
- Database: MongoDB with Mongoose ODM
- AI: Google Gemini API (@google/genai)
- Browser: Not yet recorded (to be logged during manual execution)

## Testing Scope

- Authentication and session handling: registration, login, invalid credentials, logout, and HTTP-only JWT cookies.
- Protected route access: ProtectedRoute and GuestRoute navigation rules on the frontend and protect middleware on the backend.
- Project management: creating, viewing details, editing, deleting projects, date validation, and adding members by email.
- Task management: creating, editing, viewing details, toggling subtasks, posting comments, and deleting tasks.
- Status, priority, and Kanban board: status and priority updates across To Do, In Progress, and Completed columns.
- Task search and filtering: title search, global navbar search, project/status/priority filters, and sorting.
- Gemini AI features: task breakdown generation and reviewing, editing, and saving generated subtasks to a project.

## Test Case Summary

1. TC-01 | User registration and automatic login | Expected Result: Account created with role user, cookie issued, redirected to /dashboard | Actual Result: Not Run | Status: Not Run
2. TC-02 | User login with valid credentials | Expected Result: Session established and preserved on page refresh | Actual Result: Not Run | Status: Not Run
3. TC-03 | Invalid login credentials and validation | Expected Result: Client errors shown; server returns 401 on wrong password | Actual Result: Not Run | Status: Not Run
4. TC-04 | Project creation, details, edit, member invite, and deletion | Expected Result: Project CRUD and member addition persist; invalid dates blocked | Actual Result: Not Run | Status: Not Run
5. TC-05 | Task creation, details, subtasks, comments, edit, and deletion | Expected Result: Task CRUD, subtask toggles, and comments persist in MongoDB | Actual Result: Not Run | Status: Not Run
6. TC-06 | Task status and priority updates on list and Kanban board | Expected Result: Status/priority updates persist; completedAt set on completion | Actual Result: Not Run | Status: Not Run
7. TC-07 | Task search, filtering, and sorting | Expected Result: Matching tasks returned accurately from /api/tasks | Actual Result: Not Run | Status: Not Run
8. TC-08 | Gemini AI task breakdown generation | Expected Result: Structured subtasks rendered; empty prompts blocked | Actual Result: Not Run | Status: Not Run
9. TC-09 | Reviewing, editing, and saving AI-generated subtasks | Expected Result: Selected edited subtasks saved to project; duplicates prevented | Actual Result: Not Run | Status: Not Run
10. TC-10 | Protected route and API access control | Expected Result: Unauthenticated users redirected to /login; API returns 401 | Actual Result: Not Run | Status: Not Run
11. TC-11 | Logout and post-logout session handling | Expected Result: Cookie cleared; protected routes redirect back to /login | Actual Result: Not Run | Status: Not Run

## Detailed Test Cases

### TC-01: User Registration and Automatic Login

Preconditions: Backend and frontend servers are running; user is logged out.

Test Steps:
1. Navigate to /register.
2. Enter a valid Full name (2 to 80 characters), unique Email address, Password (8+ characters with at least one letter and one number), and matching Confirm password.
3. Toggle the password visibility icon to verify masking and unmasking.
4. Click Create Account.

Expected Result: A loading indicator appears, POST /api/auth/register returns 201 with an HTTP-only taskpilot_token cookie, a success toast appears, and the user is redirected to /dashboard.
Actual Result: Not Run
Status: Not Run

### TC-02: User Login with Valid Credentials

Preconditions: A registered user account exists; user is logged out.

Test Steps:
1. Navigate to /login.
2. Enter the registered Email address and Password.
3. Click Sign In.
4. Refresh the browser on /dashboard.

Expected Result: POST /api/auth/login returns 200, the user is redirected to /dashboard with their name displayed in the welcome header and Navbar, and refreshing preserves the session via GET /api/auth/me.
Actual Result: Not Run
Status: Not Run

### TC-03: Invalid Login Credentials and Validation

Preconditions: A registered user account exists; user is logged out.

Test Steps:
1. Navigate to /login.
2. Submit an invalid email format (for example, invalid-email) or an empty password.
3. Enter a valid email with an incorrect password and click Sign In.

Expected Result: Client validation blocks malformed or empty fields with inline error text. For an incorrect password, POST /api/auth/login returns 401 ("Invalid email or password.") inside AlertBanner, and the user remains on /login.
Actual Result: Not Run
Status: Not Run

### TC-04: Project Creation and Management

Preconditions: User is logged in; a second registered user exists for member testing.

Test Steps:
1. Open Projects (/projects) and click New Project.
2. Fill in Project Name, Description, Status, Start Date, and Deadline (on or after Start Date), then click Create Project.
3. Click the project card title to open /projects/:id.
4. Click Edit Project, update the description, and click Save Changes.
5. Submit the second user's email in Add Member by Email.
6. Attempt to save a Deadline earlier than Start Date.
7. Return to /projects, click the delete icon on the project, and confirm in ConfirmDialog.

Expected Result: Project creation (201), update (200), and member invitation (200) persist across page reloads. Setting Deadline earlier than Start Date is blocked. Confirming deletion removes the project and its associated tasks and comments (200).
Actual Result: Not Run
Status: Not Run

### TC-05: Task Creation and Management

Preconditions: User is logged in and owns or belongs to at least one project.

Test Steps:
1. Open My Tasks (/tasks) and click New Task.
2. Enter Task Title, Description, Project, Assign To, Priority, Status, Due Date, Est. Hours, Tags, and a Subtask, then click Create Task.
3. Click the task title to open TaskDetailModal.
4. Toggle the subtask checkbox and post a comment using Post.
5. Click Edit Task, update the title, and click Save Changes.
6. Click the task delete icon and confirm in ConfirmDialog.

Expected Result: Task creation (201), subtask toggle (PUT /api/tasks/:id), comment post (POST /api/tasks/:id/comments), task edit (200), and deletion (200) succeed and persist across page reloads.
Actual Result: Not Run
Status: Not Run

### TC-06: Task Status and Priority Updates

Preconditions: User is logged in and at least one task is in To Do.

Test Steps:
1. Open My Tasks (/tasks), edit a task to set Priority to High or Urgent, and save.
2. Open Kanban Board (/kanban).
3. Drag the task from To Do to Completed (or change its status dropdown to Completed).
4. Refresh /kanban, then open Dashboard (/dashboard) and Analytics (/analytics).

Expected Result: PATCH /api/tasks/:id/status persists completed and records completedAt. The task stays in Completed after refresh, and Dashboard and Analytics counts reflect the update. Failed updates restore the previous column and display an error alert.
Actual Result: Not Run
Status: Not Run

### TC-07: Task Search, Filtering, and Sorting

Preconditions: Multiple tasks exist across different statuses, priorities, and due dates.

Test Steps:
1. On My Tasks (/tasks), enter a keyword in Search task title.
2. Clear the search and apply Project, Status, and Priority dropdown filters.
3. Switch Sort tasks between Due Date (Soonest) and Newest First.
4. Enter a keyword in the top Navbar Global task search input and press Enter.

Expected Result: Task results update through GET /api/tasks query parameters. Global search navigates to /tasks?search=... with matching tasks, or displays EmptyState if none match.
Actual Result: Not Run
Status: Not Run

### TC-08: Gemini AI Task Breakdown

Preconditions: User is logged in; GEMINI_API_KEY is configured in server/.env.

Test Steps:
1. Open AI Assistant (/ai-assistant) on the Task Breakdown tab.
2. Click Generate Subtasks with an empty prompt.
3. Enter a goal description, select a Target Deadline, Complexity (High), and Subtask Count (6 subtasks), then click Generate Subtasks.

Expected Result: An empty prompt displays a validation error without calling Gemini. A valid submission displays a loading state, calls POST /api/ai/breakdown, and renders GeneratedSubtaskCard items with sequence numbers, priorities, descriptions, and estimated hours.
Actual Result: Not Run
Status: Not Run

### TC-09: Reviewing, Editing, and Saving AI-Generated Subtasks

Preconditions: Generated subtasks from TC-08 are visible; at least one project exists.

Test Steps:
1. Click the edit icon on a GeneratedSubtaskCard, modify its title, priority, or estimated hours, and click Apply Edit.
2. Uncheck at least one subtask so only selected items remain checked.
3. Select a project in the Save to dropdown and click Approve & Save.
4. Open My Tasks (/tasks) or Kanban Board (/kanban) to inspect saved tasks.
5. Attempt to save the same subtask title to the same project again.

Expected Result: Only checked subtasks are persisted via POST /api/ai/save-tasks with createdBy set to the logged-in user and tag ai-planned. Saved tasks appear on /tasks and /kanban, and duplicate titles are rejected with 409.
Actual Result: Not Run
Status: Not Run

### TC-10: Protected Route Access Control

Preconditions: Both servers are running.

Test Steps:
1. While logged out, navigate directly to /dashboard, /tasks, /projects, /kanban, /ai-assistant, /analytics, /team, and /settings.
2. While logged out, send an unauthenticated request to GET /api/projects or POST /api/ai/breakdown.
3. Log in, then navigate directly to /login and /register.

Expected Result: Unauthenticated page visits redirect to /login (ProtectedRoute). Unauthenticated API calls return 401. Authenticated visits to /login or /register redirect to /dashboard (GuestRoute).
Actual Result: Not Run
Status: Not Run

### TC-11: Logout and Post-Logout Session Handling

Preconditions: User is logged in.

Test Steps:
1. Click Logout from the Navbar profile dropdown or Settings (/settings).
2. Confirm redirection to /login.
3. Click the browser Back button or navigate directly to /dashboard and /tasks.

Expected Result: POST /api/auth/logout clears the taskpilot_token cookie (200), displays "Logged out successfully.", clears AuthContext, and subsequent visits to protected pages redirect to /login.
Actual Result: Not Run
Status: Not Run

## Validation and Error Handling

### Frontend Validation

- LoginPage, RegisterPage, and SettingsPage validate required fields, email format, password strength (8+ characters with a letter and a number), password confirmation match, name length (2 to 80 characters), and http/https avatar URLs.
- ProjectModal and TaskModal require non-empty titles, enforce non-negative estimated hours, and reject deadlines earlier than start dates.
- AIAssistantPage requires task prompts of at least 3 characters, available hours between 0.5 and 24, and a target project before saving, while disabling submit buttons during active requests.
- User feedback renders through AlertBanner, NotificationToast, LoadingSpinner, ConfirmDialog, and Kanban column rollback when status updates fail.

### Backend Validation and Error Handling

- Request validators in server/validators verify types, enums, string lengths, dates, and ObjectIds for auth, project, task, comment, and AI endpoints before controllers execute.
- validateObjectId rejects malformed MongoDB identifiers (400), protect verifies JWT cookies (401), and service checks enforce project ownership and membership (403).
- The centralized error handler in server/app.js handles malformed JSON (400), Mongoose CastError (400), duplicate keys 11000 (409), ValidationError (400), ApiError, and sanitized 500 responses.
- server/services/aiService.js maps missing GEMINI_API_KEY (503), quota or rate limits (429), timeouts (504), network errors (503), and invalid JSON (502), while sanitizing AI outputs and grounding daily plans to real MongoDB tasks.

## Testing Summary

This test plan defines 11 manual test cases covering authentication and session handling, protected routes, project management, task management, Kanban transitions, search and filtering, and Gemini AI workflows. All 11 test cases remain marked Not Run until executed manually.

## Conclusion

These test cases provide a structured manual checklist for verifying TaskPilot AI end to end. Recording actual outcomes during manual testing will validate feature behavior, input validation, and authorization rules for technical evaluation.
