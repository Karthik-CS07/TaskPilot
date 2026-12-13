# CodeZero Usage Documentation

## Introduction

TaskPilot AI is a full-stack MERN task and productivity platform built with React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Mongoose, and the Google Gemini API. After implementing authentication, project and task REST APIs, a multi-page frontend, and Gemini AI integration, I used CodeZero in Visual Studio Code in read-only mode to inspect the repository, review module coupling, and verify backend APIs and Mongoose schemas without editing any files.

## Tools Used

- CodeZero (VS Code Extension): Used in read-only chat mode along with the Git Tree, Compare, and Graph views.
- Visual Studio Code: Primary IDE used to open and inspect the project.
- Git and GitHub: Used with the main and AI_Feature branches to track development and inspect diffs inside CodeZero.

## Repository Exploration

Before running targeted code reviews, I connected the local TaskPilot AI repository inside CodeZero so it could index the files and show branch history and module dependencies.

- Repository connection: CodeZero indexed 105 files in the taskpilot repository and displayed both local and remote branches (main and AI_Feature) with commits 29a6e0c on main and 55b7a96 on AI_Feature.
- Branch comparison: Using the Compare view between main and AI_Feature (1 commit, 11 files under GeminiAI_Feature / 55b7a96), I reviewed the 11 frontend and backend files added or updated for Gemini AI integration.
- Module dependency graph: Using the Graph view grouped by folders, I inspected the separation between frontend folders (pages, services, tasks, projects, dashboard, hooks, context, layouts) and backend folders (services, models, controllers, utils, validators, middleware, routes). The client/src/pages node showed 12 symbols with 12 incoming and 92 outgoing references.

## Code0 Development Activities

### Activity 1: MERN Architecture Analysis

Objective

Understand the three-tier MERN architecture, the separation between client and server, frontend-to-backend communication, authentication, MongoDB connectivity, and how Gemini AI fits into the system.

Work Performed

In the CodeZero Chat tab, I asked CodeZero to analyze the TaskPilot AI architecture using only the actual repository files without modifying any code. CodeZero inspected entry points, configuration files, and core modules before generating a summary.

Observations and Learnings

- The application separates concerns across a React and Vite frontend (client), an Express REST API (server), MongoDB/Mongoose persistence, and server-side Gemini endpoints.
- Both apps can start from the root through scripts/dev.mjs, while server/server.js connects to MongoDB before starting the Express app in server/app.js.
- On the client, App.jsx handles routing across pages under client/src/pages, supported by AuthContext.jsx, ProtectedRoute, GuestRoute, and Axios services.
- Authentication uses HTTP-only JWT cookies (taskpilot_token) across authController.js, cookies.js, jwt.js, authMiddleware.js, and User.js (bcrypt with 12 salt rounds), with AuthContext calling /auth/me on startup.
- Project, task, comment, activity, notification, and AI routes return a success/message/data payload (while auth routes return status: success), and errors pass to a centralized error handler in server/app.js.

Screenshot Reference

[Screenshots/Code0_Activity1.png](Screenshots/Code0_Activity1.png)

### Activity 2: Backend REST API Review

Objective

Review the implemented Express routes, controllers, middleware, and validators to inspect endpoint coverage, HTTP methods, request validation, authentication and authorization checks, and error handling.

Work Performed

I asked CodeZero in the Chat tab to inspect the Express routes, controllers, middleware, and validators without modifying files and to cite real file paths and line references.

Observations and Learnings

- CodeZero scanned server/app.js (lines 26 to 32) and the route modules, identifying 29 REST endpoints across seven mount points: /api/health (1), /api/auth (5), /api/projects (6), /api/tasks (10 total: 8 task endpoints and 2 comment endpoints), /api/activity (1), /api/notifications (2), and /api/ai (4).
- Request payloads pass through validator modules before reaching controllers.
- Private routes enforce JWT verification through the protect middleware, and centralized error middleware handles malformed JSON, Mongoose errors, operational ApiError responses, and fallback server errors.
- Listing all endpoints in one view made it easy to separate public routes (/api/health, /api/auth/register, /api/auth/login, /api/auth/logout) from authenticated routes.

Screenshot Reference

[Screenshots/Code0_Activity2.png](Screenshots/Code0_Activity2.png)

### Activity 3: MongoDB Schema and Database Design Review

Objective

Review all Mongoose models in server/models, including schema fields, data types, validation rules, indexes, ObjectId references, and project ownership and membership checks.

Work Performed

In the CodeZero Chat tab, I prompted CodeZero to inspect the Mongoose schemas and database query and permission logic without modifying files.

Observations and Learnings

- Persistence is normalized across six Mongoose models: User, Project, Task, Comment, ActivityLog, and Notification.
- server/models/User.js defines name (required, 2 to 80 chars), email (required, unique, lowercase, regex-validated), password (required, min 6 chars, excluded by default via select false), avatar, role (user, teamAdmin, teamMember, default user), timestamps, a bcrypt pre-save hook (12 salt rounds), and comparePassword().
- server/models/Project.js defines name (required, up to 120 chars), description (up to 2,000 chars), owner (User ObjectId), members (User ObjectId array), status (active, completed, archived), and startDate and deadline fields.
- Tracing schemas alongside service queries clarified how ObjectId references connect projects, tasks, comments, activity logs, and notifications, and how owner and members fields control project access.

Screenshot Reference

[Screenshots/Code0_Activity3.png](Screenshots/Code0_Activity3.png)

## Key Learnings

1. Separating the backend into routes, validators, controllers, services, and models—and the frontend into pages, components, context, hooks, and services—keeps the codebase readable and modular.
2. Prompting CodeZero to cite repository files without editing code makes it effective for read-only architecture, API, and schema reviews.
3. The Dependency Graph and Branch Comparison views make module coupling and feature-branch diffs (AI_Feature) easy to inspect.
4. Reviewing models together with middleware highlights how HTTP-only cookies, select false password protection, ObjectId references, and project-scoped authorization work together.

## How Code0 Supported Development

- Provided concise summaries of how the React frontend, Express API, MongoDB models, and Gemini AI service connect after multi-phase implementation.
- Compiled endpoint and schema inventories directly from repository files without manual file-by-file lookup.
- Provided clear Git branch visibility and diff tracking inside VS Code.

## Screenshot Evidence

Repository Connection and Git Tree
![Repository Connection](Screenshots/Code0_Repository.png)

Branch Comparison (main vs AI_Feature)
![Branch Comparison](Screenshots/Code0_BranchComparison.png)

Module Dependency Graph
![Dependency Graph](Screenshots/Code0_dependencyGraph.png)

Activity 1: MERN Architecture Analysis
![Activity 1](Screenshots/Code0_Activity1.png)

Activity 2: Backend REST API Review
![Activity 2](Screenshots/Code0_Activity2.png)

Activity 3: MongoDB Schema and Database Design Review
![Activity 3](Screenshots/Code0_Activity3.png)

## Conclusion

Using CodeZero in VS Code enabled a structured, read-only review of TaskPilot AI's architecture, 29 backend REST endpoints across seven mount points, six Mongoose models, and AI_Feature branch changes. All application source code remained untouched while producing a clear overview of the system.
