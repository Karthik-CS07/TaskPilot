# TaskPilot AI

**Plan Smarter. Work Faster. Achieve More.**

TaskPilot AI is an AI-powered task and productivity management platform built with the MERN stack. It helps individuals and teams create projects, organize tasks, manage deadlines, collaborate, and improve productivity using AI-powered task planning.

---

## Tech Stack

### Frontend (`client/`)
- React.js & Vite (JavaScript, ES Modules)
- Tailwind CSS (`@tailwindcss/vite`)
- React Router DOM
- Axios
- Recharts
- Lucide React

### Backend (`server/`)
- Node.js & Express.js (JavaScript, ES Modules)
- MongoDB & Mongoose
- JWT (`jsonwebtoken`) & `bcryptjs`
- `cors` & `dotenv`

### AI (Planned for Later Phase)
- Google Gemini API

---

## Project Structure

```text
TaskPilot/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── assets/             # Static assets
│   │   ├── components/
│   │   │   ├── ai/             # AI planning components (upcoming)
│   │   │   ├── common/         # Reusable UI primitives (BrandLogo, Button)
│   │   │   ├── dashboard/      # Dashboard widgets (upcoming)
│   │   │   ├── projects/       # Project components (upcoming)
│   │   │   └── tasks/          # Task components (upcoming)
│   │   ├── context/            # React context providers (upcoming)
│   │   ├── hooks/              # Custom hooks (upcoming)
│   │   ├── layouts/            # Page layouts (PublicLayout)
│   │   ├── pages/              # Route pages (LandingPage, AuthPlaceholderPage)
│   │   ├── services/           # API service modules (upcoming)
│   │   ├── utils/              # Frontend utilities (upcoming)
│   │   ├── App.jsx             # Route configuration
│   │   ├── index.css           # Tailwind CSS entry
│   │   └── main.jsx            # React entry point
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                     # Node.js + Express backend
│   ├── config/                 # Database & app config (upcoming)
│   ├── controllers/            # Route controllers (upcoming)
│   ├── middleware/             # Express middleware (upcoming)
│   ├── models/                 # Mongoose schemas (upcoming)
│   ├── routes/                 # API routes (upcoming)
│   ├── services/               # Business & AI services (upcoming)
│   ├── utils/                  # Backend helpers (upcoming)
│   ├── validators/             # Request validators (upcoming)
│   ├── .env.example
│   ├── app.js                  # Express application setup
│   ├── package.json
│   └── server.js               # HTTP server entry point
├── scripts/
│   └── dev.mjs                 # Root helper to start client and server together
├── .gitignore
├── package.json
└── README.md
```

---

## Environment Setup

1. Copy the example environment files when configuring local environments:
   - `server/.env.example` → `server/.env`
   - `client/.env.example` → `client/.env`
2. Never commit `.env` files or API secrets to version control.

---

## Getting Started

### Install Dependencies

```bash
npm run install:all
```

Or install separately:

```bash
cd client && npm install
cd ../server && npm install
```

### Run Both Servers (Root Helper)

```bash
npm run dev
```

### Run Separately

**Frontend (Vite dev server):**
```bash
cd client
npm run dev
```

**Backend (Express API server):**
```bash
cd server
npm run dev
```

- Frontend runs at `http://localhost:5173`
- Backend health endpoint runs at `http://localhost:5000/api/health`

---

## Current Status: Phase 1 — Project Initialization

- Initialized `client` (React + Vite + Tailwind CSS) and `server` (Node.js + Express ES Modules).
- Created clean folder architectures for frontend and backend.
- Built the initial SaaS landing page for TaskPilot AI.
- Database connection, authentication, and Gemini AI integration are intentionally deferred to upcoming phases.
