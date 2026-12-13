# CodeZero Usage Documentation — TaskPilot AI

## Introduction

**TaskPilot AI** is a full-stack MERN productivity and task management platform built with React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Mongoose, and the Google Gemini API. As the codebase grew across multiple development phases—covering authentication, project and task REST APIs, a multi-page SaaS frontend, and Gemini AI integration—I wanted a structured way to review the entire system from end to end without making unintended edits.

I used **CodeZero** inside VS Code in read-only exploration mode (`asks first`) to inspect the repository, verify how modules depend on one another, trace backend APIs and Mongoose schemas, and review changes across Git branches.

---

## Tools Used

- **CodeZero (VS Code Extension):** Used for repository indexing, architecture Q&A in the `Chat` tab (`Code-Zero` agent), Git branch management and diff comparison in the `Git Tree` / `Compare` views, and module relationship visualization in the `Graph` view.
- **Visual Studio Code:** Primary IDE where TaskPilot AI (`Karthik-CS07/taskpilot`) was opened and analyzed.
- **Git & GitHub (`main` and `AI_Feature` branches):** Used to organize feature development and inspect branch-level changes inside CodeZero.

---

## Supporting Evidence: Repository Connection, Branch Comparison, and Dependency Graph

Before diving into targeted code reviews, I connected my local TaskPilot AI repository in CodeZero so it could index the workspace and map out its Git history and module structure.

### Repository Connection and Git Tree

CodeZero indexed 105 files in the `taskpilot` workspace and displayed both local and remote branches (`main` and `AI_Feature`) along with the commit history (`29a6e0c` on `main` and `55b7a96` on `AI_Feature`).

![CodeZero Repository Connection and Git Tree](screenshots/Code0_Repository.png)

### Branch Comparison (`main` vs. `AI_Feature`)

Using CodeZero's **Compare** view, I compared the `main` base branch against the `AI_Feature` target branch (`1 commit, 11 files` under commit `GeminiAI_Feature` / `55b7a96`). This gave me a clear summary of every frontend and backend file added or updated for Gemini AI integration (`GeneratedSubtaskCard.jsx`, `AIAssistantPage.jsx`, `DashboardPage.jsx`, `aiService.js` on the client; `app.js`, `aiController.js`, `aiRoutes.js`, `aiService.js`, `aiValidator.js`, `package.json`, and `package-lock.json` on the server).

![CodeZero Branch Comparison between main and AI_Feature](screenshots/Code0_BranchComparison.png)

### Module Dependency Graph

Using CodeZero's **Graph** view grouped by folders, I visualized the separation between the frontend modules (`client/src/pages`, `src/services`, `tasks`, `projects`, `dashboard`, `hooks`, `context`, `layouts`) and backend modules (`server/services`, `models`, `controllers`, `server/utils`, `validators`, `middleware`, `routes`). Inspecting the `client/src/pages` node showed 12 symbols with 12 incoming and 92 outgoing references, showing how page components connect to UI components, hooks, and API services.

![CodeZero Module Dependency Graph](screenshots/Code0_dependencyGraph.png)

---

## Activities Performed

### 1. Understanding the Project Architecture

#### What I Wanted to Understand
I wanted a high-level yet concrete overview of how TaskPilot AI is structured as a MERN application—specifically the separation between `client/` and `server/`, how the React frontend communicates with the Express backend, how authentication and MongoDB connectivity are wired, and how the Gemini AI integration fits into the architecture.

#### How I Used CodeZero
In the CodeZero **Chat** tab, I asked CodeZero to analyze the TaskPilot AI architecture using only the actual repository files and without modifying any code. CodeZero searched and read the project entry points, configuration files, and core modules before generating a structured breakdown.

#### What I Learned from Its Analysis
- **Three-Tier MERN + AI Architecture:** TaskPilot AI is organized into a React/Vite single-page application (`client/`), a Node.js/Express REST API (`server/`), MongoDB/Mongoose persistence, and server-side Gemini AI endpoints.
- **Startup & Entry Points:** Both applications can be launched from the root via `scripts/dev.mjs`, while the backend initializes MongoDB before starting the HTTP listener through `server/server.js` and `server/app.js`.
- **Frontend Structure:** `client/src/App.jsx` handles routing across screens under `client/src/pages/`, backed by `AuthContext.jsx`, `ProtectedRoute`, `GuestRoute`, and Axios service modules.
- **Authentication Flow:** Authentication relies on HTTP-only JWT cookies (`taskpilot_token`) managed across `server/controllers/authController.js`, `server/utils/cookies.js`, `server/utils/jwt.js`, `server/middleware/authMiddleware.js`, and `server/models/User.js` (using bcrypt with 12 salt rounds). On the client, `AuthContext.jsx` calls `/auth/me` on startup to restore session state while `ProtectedRoute` and `GuestRoute` guard navigation.
- **Response & Error Flow:** Newer API endpoints (projects, tasks, comments, activity, notifications, and AI) return a `{ success, message, data }` shape (while auth endpoints return `{ status: 'success', ... }`), and errors flow through the centralized Express error handler in `server/app.js`.

#### How It Helped Me Understand or Review My Project
Seeing the end-to-end flow traced to actual file paths helped me see how concerns are separated across frontend pages/services and backend routes/controllers/services, and how JWT verification and Gemini API calls are kept on the server.

![CodeZero Activity 1 - Project Architecture Analysis](screenshots/Code0_Activity1.png)

---

### 2. Reviewing Backend REST APIs

#### What I Wanted to Understand
I wanted to audit all implemented Express routes, controllers, middleware, and validators to verify endpoint coverage, HTTP methods, request validation rules, authentication and authorization enforcement, response consistency, and potential error-handling or security gaps.

#### How I Used CodeZero
I prompted CodeZero in the **Chat** tab to inspect the actual Express routes, controllers, middleware, and validators without editing any files, and to cite real file names and line evidence from the codebase.

#### What I Learned from Its Analysis
- **Complete Endpoint Inventory:** CodeZero scanned `server/app.js` (lines 26–32) and the route files, identifying **29 REST endpoints across seven mount points**: `/api/health` (1 endpoint), `/api/auth` (5 endpoints), `/api/projects` (6 endpoints), `/api/tasks` (10 endpoints: 8 task endpoints plus 2 nested comment endpoints), `/api/activity` (1 endpoint), `/api/notifications` (2 endpoints), and `/api/ai` (4 endpoints).
- **Validation & Security Layers:** Requests pass through dedicated validator modules before reaching controllers, private routes use JWT verification middleware (`protect`), and centralized error handling formats error responses in one place.

#### How It Helped Me Understand or Review My Project
Reviewing the endpoint breakdown alongside the route files made it easier to trace which routes are public (`/api/health`, `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`) versus protected by authentication middleware, and how validators sit ahead of controllers.

![CodeZero Activity 2 - Backend REST API Review](screenshots/Code0_Activity2.png)

---

### 3. Reviewing the MongoDB Database Design

#### What I Wanted to Understand
I wanted to verify the full Mongoose data model design across `server/models/`—including schema fields, data types, validation rules, indexes, `ObjectId` references, and how ownership and project-member permissions are enforced across collections.

#### How I Used CodeZero
In the CodeZero **Chat** tab, I asked CodeZero to inspect all Mongoose schemas and database-related query/permission logic without modifying files, focusing on model relationships, validation, indexes, and potential design improvements.

#### What I Learned from Its Analysis
- **Normalized Six-Collection Design:** Persistence is structured across six Mongoose models (`User`, `Project`, `Task`, `Comment`, `ActivityLog`, and `Notification`).
- **User Model (`server/models/User.js`):** Defines `name` (required, trimmed, 2–80 characters), `email` (required, unique, lowercase, trimmed, regex-validated), `password` (required, minimum 6 characters, excluded from default queries via `select: false`), `avatar` (optional URL string), `role` (`user`, `teamAdmin`, `teamMember`, defaulting to `user`), and automatic `createdAt`/`updatedAt` timestamps, along with a bcrypt pre-save hook (12 salt rounds) and `comparePassword()`.
- **Project Model (`server/models/Project.js`):** Defines `name` (required, up to 120 characters), `description` (optional, up to 2,000 characters), `owner` (required `User` `ObjectId`), `members` (array of `User` `ObjectId`s), `status` (`active`, `completed`, `archived`), and timeline dates (`startDate`, `deadline`).
- **Cross-Model Relationships & Permissions:** CodeZero traced how `ObjectId` references link users, projects, tasks, comments, activity logs, and notifications, and how ownership and project-member checks are enforced in application queries and services.

#### How It Helped Me Understand or Review My Project
Reviewing the schemas alongside the permission and query logic helped me check how relationships are structured with `ObjectId` references, how password hashes are excluded by default with `select: false`, and how authorization checks use the `owner` and `members` fields defined in the models.

![CodeZero Activity 3 - MongoDB Database Design Review](screenshots/Code0_Activity3.png)

---

## Key Learnings

1. **Clear Architectural Boundaries:** Separating `routes/`, `validators/`, `controllers/`, `services/`, and `models/` on the backend—and `pages/`, `components/`, `context/`, `hooks/`, and `services/` on the frontend—makes tracing features straightforward.
2. **Evidence-Based Code Reviews:** Asking CodeZero to cite exact file paths and avoid modifying files made it useful as a read-only architecture and code review aid.
3. **Visualizing Coupling Early:** Using the Dependency Graph and Branch Comparison views made it easy to see which modules carry high fan-out (such as `client/src/pages`) and inspect the 11 files changed on the `AI_Feature` branch.
4. **Data & Security Patterns:** Tracing schemas alongside middleware highlighted how HTTP-only JWT cookies (`taskpilot_token`), `select: false` password protection, `ObjectId` references, and project-scoped authorization work together across the codebase.

---

## How CodeZero Helped in the Project

- **Faster Navigation Across My Own Codebase:** After building TaskPilot AI across multiple phases, CodeZero helped me quickly review how the frontend and backend layers connect.
- **Structured Review of APIs and Schemas:** Instead of manually opening every route, validator, and model file one by one, I could ask CodeZero to summarize endpoints, validation rules, and schema fields with references to repository files.
- **Git Visibility:** Having repository indexing, branch comparison, and dependency visualization inside VS Code made it easier to review the scope of the `AI_Feature` branch.

---

## Conclusion

Using CodeZero in VS Code provided a clean, structured way to review TaskPilot AI's MERN architecture, list its 29 backend REST endpoints across seven mount points, inspect its six Mongoose models and permission boundaries, and visually review module dependencies and branch changes. Every review activity was conducted in read-only mode, leaving the application source code untouched while giving me a clearer overview of how the project is organized.
