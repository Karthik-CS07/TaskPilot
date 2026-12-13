# TaskPilot AI

Plan Smarter. Work Faster. Achieve More.

## Project Overview

TaskPilot AI is a full-stack MERN task and productivity management platform built for individuals and teams. It helps users break down complex goals, organize projects, manage deadlines, collaborate on tasks, and track progress inside a unified workspace backed by MongoDB and the Google Gemini API.

## Key Features

- User authentication and profile management using bcryptjs password hashing, HTTP-only JWT cookies, and protected client and server routes.
- Project management supporting project creation, editing, deletion, date validation, member invitations by email, and automatic completion progress tracking.
- Task management with descriptions, assignees, due dates, estimated hours, tags, interactive subtask checklists, task comments, CSV export, search, filtering, sorting, and pagination.
- Drag-and-drop Kanban board with To Do, In Progress, and Completed columns, automatic completion timestamps, and rollback on failed updates.
- Gemini AI assistant for breaking goals into editable subtasks, recommending task priorities, generating daily work plans from pending tasks, and saving approved subtasks to projects.
- Dashboard KPIs, Recharts analytics charts, workspace activity logs, team member directory, and in-app notifications with unread tracking.

## Technology Stack

Frontend (client):
- React 19, Vite, and JavaScript ES Modules
- Tailwind CSS v4 and Lucide React icons
- React Router DOM, Axios, and Recharts

Backend (server):
- Node.js and Express 5 with JavaScript ES Modules
- cors and dotenv

Database and Authentication:
- MongoDB and Mongoose ODM
- jsonwebtoken, bcryptjs, and HTTP-only session cookies

AI Integration:
- Google Gen AI SDK (@google/genai) running on the Express server

## System Architecture

TaskPilot AI follows a three-tier client-server architecture:

1. The React and Vite frontend renders public and authenticated pages and sends credentialed requests through a centralized Axios client configured with `withCredentials: true`.
2. The Express API parses authentication cookies, validates request payloads, enforces JWT authentication and project permissions, and delegates business logic to backend services.
3. MongoDB stores application data across six Mongoose models initialized at startup.
4. Google Gemini requests run exclusively on the backend using `GEMINI_API_KEY` and structured JSON schema validation before returning suggestions or creating task records.

## Project Folder Structure

```text
TaskPilot/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ai/                 GeneratedSubtaskCard
│   │   │   ├── common/             Navbar, Sidebar, Modals, Badges, Guards, UI primitives
│   │   │   ├── dashboard/          StatCard
│   │   │   ├── projects/           ProjectCard, ProjectModal
│   │   │   └── tasks/              TaskCard, TaskModal, TaskDetailModal, KanbanColumn
│   │   ├── context/                AuthContext
│   │   ├── hooks/                  useAuth
│   │   ├── layouts/                DashboardLayout, PublicLayout
│   │   ├── pages/                  Landing, Auth, Dashboard, Tasks, Projects, Kanban, AI, Analytics, Team, Settings
│   │   ├── services/               Axios API service modules
│   │   ├── utils/                  Formatters, trend builder, CSV export
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/                     db.js, env.js
│   ├── controllers/                activity, ai, auth, comment, health, notification, project, task
│   ├── middleware/                 authMiddleware.js, validateObjectId.js
│   ├── models/                     User, Project, Task, Comment, ActivityLog, Notification, index.js
│   ├── routes/                     activity, ai, auth, health, notification, project, task routes
│   ├── services/                   Business logic and Gemini AI service
│   ├── utils/                      ApiError, apiResponse, cookies, jwt, validation
│   ├── validators/                 Request payload validators
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── scripts/
│   └── dev.mjs                     Starts server and client together
├── Screenshots/                    CodeZero review screenshots
├── .gitignore
├── CODE0_USAGE.md
├── TESTING.md
├── package.json
└── README.md
```

## Database Design

Data is stored across six Mongoose models in server/models using ObjectId references:

- User: Stores name, unique lowercase email, hashed password (excluded by default with select false), avatar URL, role (user, teamAdmin, teamMember), and timestamps.
- Project: Stores name, description, owner (User reference), members (array of User references), status (active, completed, archived), startDate, deadline, and timestamps.
- Task: Stores title, description, project (Project reference), createdBy (User reference), assignedTo (optional User reference), priority (low, medium, high, urgent), status (todo, in-progress, completed), dueDate, estimatedHours, tags, embedded subtasks, completedAt, and timestamps.
- Comment: Links task (Task reference) and user (User reference) with content and createdAt.
- ActivityLog: Records audit actions linking user, optional project, optional task, action, details, and createdAt.
- Notification: Stores user alerts with recipient (User reference), title, message, type, isRead, and createdAt.

## Prerequisites

- Node.js (v18 or higher recommended; developed on Node.js v22)
- npm
- A MongoDB or MongoDB Atlas connection string
- A Google Gemini API key for AI Assistant features

## Installation and Setup

1. Clone the repository and open the project directory:

```bash
git clone https://github.com/Karthik-CS07/TaskPilot.git
cd TaskPilot
```

2. Install dependencies for both backend and frontend from the root directory:

```bash
npm run install:all
```

Or install them separately:

```bash
cd server && npm install
cd ../client && npm install
```

3. Create local environment files in server/.env and client/.env based on the example templates. Do not commit .env files to version control.

## Environment Configuration

Backend environment variables (server/.env):

Variables listed in server/.env.example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Additional variables supported by the backend code (server/app.js, server/utils/cookies.js, server/utils/jwt.js, and server/services/aiService.js):

```env
NODE_ENV=development
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-4-hydrogen
```

- PORT: Express server port (default 5000).
- MONGODB_URI: MongoDB connection string read by server/config/db.js.
- JWT_SECRET and JWT_EXPIRES_IN: Secret key and expiration duration (7d default) for JWT tokens.
- CLIENT_URL: Allowed CORS origin for credentialed requests (default http://localhost:5173).
- NODE_ENV: Environment mode controlling cookie security flags and error responses.
- GEMINI_API_KEY: Server-only API key for @google/genai.
- GEMINI_MODEL: Optional model override; if omitted, server/services/aiService.js tries gemini-4-hydrogen and falls back to gemini-3.5-flash-lite.

Frontend environment variables (client/.env), defined in client/.env.example:

```env
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

Start both the backend and frontend together from the root folder:

```bash
npm run dev
```

Or run each server separately:

```bash
# Backend (http://localhost:5000, health check at /api/health)
cd server
npm run dev
```

```bash
# Frontend (http://localhost:5173)
cd client
npm run dev
```

Other scripts available in package.json files:

- Root: npm run dev:server, npm run start:server, npm run dev:client, npm run build, npm run lint
- Server: npm start
- Client: npm run build, npm run lint, npm run preview

## Screenshots

No TaskPilot AI application UI screenshots are currently stored in the Screenshots folder. That directory currently holds only CodeZero analysis screenshots referenced in [CODE0_USAGE.md](CODE0_USAGE.md).

## Code0 Integration and Usage

CodeZero was used in VS Code in read-only mode to inspect the TaskPilot AI codebase, review the three-tier MERN and Gemini architecture, inventory the 29 backend REST endpoints across seven mount points, and trace the six Mongoose schemas and permission rules. Details and screenshots are available in [CODE0_USAGE.md](CODE0_USAGE.md).

## Known Limitations

- Team member removal and workspace role management are not implemented; project owners can invite existing users via POST /api/projects/:id/members.
- Settings shows unread notification counts, while persistent notification preference toggles do not have a backend endpoint.
- Gemini AI endpoints require a valid GEMINI_API_KEY in server/.env; otherwise /api/ai routes return 503.
- No automated unit or integration test suite is configured in server/package.json or client/package.json.
- Production deployment is pending and no live deployment URL is available.

## Future Enhancements

- Add member removal and role management workflows for project teams.
- Persist user notification preferences in MongoDB.
- Add automated unit and integration tests for backend services and React components.
- Set up production deployment and environment hardening.

## Author Information

- GitHub: [Karthik-CS07](https://github.com/Karthik-CS07)
- Repository: [TaskPilot](https://github.com/Karthik-CS07/TaskPilot)
