# SpyGlass — Internal Project Manager

A Single Page Application (SPA) for managing internal company projects, built with **Vanilla JS + Vite** and a mock REST API powered by **json-server**.

---

## Description

SpyGlass allows a team to manage projects through role-based access:

- **Managers** have full CRUD over all projects.
- **Collaborators** can view their assigned projects and update their status.

---

## Technologies

| Layer       | Technology              |
|-------------|-------------------------|
| Frontend    | Vanilla JS (ES Modules) |
| Bundler     | Vite 5                  |
| Styles      | Custom CSS (CSS Variables, no framework) |
| Mock API    | json-server 0.17        |
| Storage     | localStorage (session + theme) |

---

## Installation

```bash
# 1. Clone or enter the project folder
cd spyglass

# 2. Install dependencies
npm install
```

---

## Running the Project

You need **two terminals** running simultaneously:

### Terminal 1 — Start the mock API (json-server)
```bash
npm run server
# json-server starts on http://localhost:3001
```

### Terminal 2 — Start the Vite dev server
```bash
npm run dev
# or: npm start
# App opens on http://localhost:5173
```

> ⚠️ **Both must run at the same time.** The app calls `http://localhost:3001` for all data.

---

## About Vite and `npm start`

Vite is a modern build tool that provides:
- **Instant dev server** with Hot Module Replacement (HMR)
- **ES Modules natively** in the browser during development
- **Fast builds** via Rollup for production

`npm run dev` (aliased as `npm start`) launches the Vite dev server. Unlike older setups (e.g., webpack-dev-server), Vite serves your source files directly — no bundling step during development. Your `index.html` is the entry point; Vite resolves `type="module"` scripts automatically.

Key commands:
```
npm start       → same as npm run dev  → starts Vite dev server
npm run build   → bundles for production (outputs to /dist)
npm run preview → serves the production build locally
npm run server  → starts json-server on port 3001
```

---

## Test Users

| Role         | Email              | Password |
|--------------|--------------------|----------|
| Manager      | manager@test.com   | 1234   |
| Collaborator | user@test.com      | abcd   |

---

## Project Structure

```
spyglass/
├── index.html                  ← HTML entry point
├── vite.config.js              ← Vite configuration
├── db.json                     ← json-server mock database
├── package.json
└── src/
    ├── api/
    │   ├── config.js           ← Base fetch wrapper + API_BASE URL
    │   ├── users.js            ← Users API calls
    │   └── projects.js         ← Projects CRUD API calls
    ├── auth/
    │   ├── auth.js             ← Login / logout logic
    │   └── session.js          ← localStorage session management
    ├── router/
    │   └── router.js           ← Hash-based SPA router + guards
    ├── components/
    │   ├── sidebar.js          ← App shell with sidebar navigation
    │   ├── projectModal.js     ← Create / Edit project modal
    │   ├── confirmDialog.js    ← Delete confirmation dialog
    │   └── pagination.js       ← Reusable pagination component
    ├── pages/
    │   ├── login.js            ← Login page
    │   ├── main.js             ← App bootstrap, router init
    │   ├── dashboard.js        ← Dashboard (stats + recent)
    │   ├── projects.js         ← Projects list (search, filter, CRUD)
    │   └── projectDetail.js    ← Project detail view
    ├── utils/
    │   ├── toast.js            ← Toast notification system
    │   ├── loader.js           ← Global loader overlay
    │   ├── validators.js       ← Form validation helpers
    │   └── dom.js              ← DOM helpers (el, qs, badges, dates)
    └── styles/
        └── main.css            ← All styles (CSS variables, dark mode)
```

---

## Role Permissions

| Action                        | Manager | Collaborator        |
|-------------------------------|---------|---------------------|
| View all projects             | ✅      | ❌                  |
| View assigned projects        | ✅      | ✅                  |
| Create project                | ✅      | ❌                  |
| Edit project (full)           | ✅      | ❌                  |
| Delete project                | ✅      | ❌                  |
| Update own project status     | ✅      | ✅ (own only)       |
| View dashboard stats (all)    | ✅      | ❌                  |
| View dashboard stats (own)    | ✅      | ✅                  |
| Access admin views            | ✅      | ❌ (redirected)     |

---

## Technical Decisions

- **Hash-based routing** (`#/path`): No server configuration needed; works with Vite's dev server and any static host.
- **No framework**: Demonstrates core DOM manipulation, event delegation, and ES module architecture.
- **localStorage for session**: Persists across page refreshes and browser restarts. Password is stripped before storing.
- **css custom properties for theming**: Dark mode is toggled by setting `data-theme="dark"` on `<html>` — zero JS logic for individual colors.
- **Modular API layer**: All `fetch` calls are centralized in `src/api/`. Components never call `fetch` directly.
- **`withLoader()` wrapper**: Any async operation can show the global loader with a single utility function.
- **json-server query params**: Login uses `GET /users?email=x&password=y` — json-server supports this natively.
- **Form validation**: Fully client-side before any API call; errors shown inline per field.

---

## Extra Features Implemented

- ✅ Dark mode (persistent via localStorage)
- ✅ Search by name / description
- ✅ Filter by status
- ✅ Pagination (6 items per page)
- ✅ Toast notifications (success / error / info)
- ✅ Global loader overlay
- ✅ Advanced form validation with inline errors