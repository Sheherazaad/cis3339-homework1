# CIS 3339 Homework 1 – Student Management System

A full-stack student, course, and enrollment manager built with **Vue 3 (Composition API)**, **Vue Router**, **Pinia**, **Express**, and **MongoDB** (Mongoose).

## Required software

| Software | Version |
| --- | --- |
| Node.js (includes npm) | 18.18 or newer (20 LTS / 22 LTS recommended) |
| MongoDB Community Edition | 6.0 or newer, running locally on the default port `27017` |
| A modern web browser | Chrome, Edge, Firefox, or Safari |

## Environment variables

The real configuration file is committed at **`backend/.env`**:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable | Purpose | Default |
| --- | --- | --- |
| `MONGODB_URI` | Local MongoDB connection string (no credentials) | *required* |
| `PORT` | Port the Express server listens on | `3000` |

The `cis3339_homework1` database **does not need to exist**. On startup the server creates the `students`, `courses`, and `enrollments` collections and their unique indexes automatically. There is no seed, migration, or import step.

## 1. Start MongoDB Community Edition

Use whichever matches your OS:

- **Windows:** MongoDB installs as a service and usually starts by itself. If it isn't running, open *Services* and start **MongoDB Server**, or run `net start MongoDB` in an administrator terminal.
- **macOS (Homebrew):** `brew services start mongodb-community`
- **Linux (systemd):** `sudo systemctl start mongod`
- **Any OS (manual):** `mongod --dbpath <path-to-an-empty-folder>`

If MongoDB is not running, the server still starts and keeps retrying every 5 seconds. Until it connects, the API answers with a clear `503` error.

## 2. Install dependencies

From the repository root:

```bash
npm install
```

This installs the backend and frontend dependencies too (it runs `npm install` in `backend/` and `frontend/`). If you'd rather run them by hand: `npm install --prefix backend` and `npm install --prefix frontend`.

## 3. Build the production frontend

```bash
npm run build
```

This runs Vite, which writes the compiled Vue app to `frontend/dist/`.

## 4. Start the server

```bash
npm start
```

Then open **http://localhost:3000** in a browser.

Express serves both the REST API (`/api/...`) and the built Vue app. Any routed page (for example `http://localhost:3000/courses`) can be refreshed without a 404. Press `Ctrl+C` to stop the server.

### Quick reference

```bash
npm install
npm run build
npm start
# open http://localhost:3000
```

## Development mode (optional)

Run these in two terminals for hot reload:

```bash
npm run dev:backend    # Express API on http://localhost:3000 (restarts on change)
npm run dev:frontend   # Vite dev server on http://localhost:5173 (proxies /api to :3000)
```

## Features

- **Students:** add (name, student ID, phone, ZIP), search by partial name or exact ID, list all, and delete. Deleting a student also deletes that student's enrollments.
- **Courses:** add (course ID, course name), list, and delete. Deleting a course also deletes its enrollments.
- **Enrollments:** pick an existing student and course from dropdowns filled from the API, enroll, and list every student in a selected course.
- **Validation:** required fields and formats are checked in the browser and again on the server. Duplicate student IDs, course IDs, and enrollments are rejected with `409 Conflict`, enforced both by checks in the routes and by unique MongoDB indexes.
- **Feedback:** every view shows loading, empty, error, and success states (toast notifications plus inline form errors).
- **Accessibility and responsive layout:** labeled controls, `aria-invalid` and `aria-describedby` on fields with errors, live regions for status messages, a skip link, visible focus outlines, and tables that turn into stacked cards on narrow screens.

## REST API

All responses are JSON. Errors are returned as `{ "error": "message", "details": { field: message } }`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Server and database status |
| GET | `/api/students?search=term` | List students, optionally filtered by name or ID |
| GET | `/api/students/:studentId` | Get one student |
| POST | `/api/students` | Create `{ name, studentId, phone, zip }` → `201` / `400` / `409` |
| DELETE | `/api/students/:studentId` | Delete the student and their enrollments → `200` / `404` |
| GET | `/api/courses` | List courses |
| POST | `/api/courses` | Create `{ courseId, name }` → `201` / `400` / `409` |
| DELETE | `/api/courses/:courseId` | Delete the course and its enrollments → `200` / `404` |
| GET | `/api/courses/:courseId/students` | Roster of students enrolled in a course |
| GET | `/api/enrollments` | List all enrollments (with student and course) |
| POST | `/api/enrollments` | Enroll `{ studentId, courseId }` → `201` / `400` / `404` / `409` |
| DELETE | `/api/enrollments/:id` | Remove a single enrollment |

## Data model (MongoDB)

- **students:** `name`, `studentId` (unique, digits), `phone`, `zip`, timestamps
- **courses:** `courseId` (unique, stored uppercase, e.g. `CIS 3339`), `name`, timestamps
- **enrollments:** `student` → ObjectId of a Student, `course` → ObjectId of a Course, with a unique compound index on `{ student, course }`

## Project structure

```
backend/
  .env                  MongoDB connection string and port (committed)
  server.js             Express app: API routes and static hosting of frontend/dist
  config/               Mongoose setup, connection, retry, and collection/index creation
  models/               Student, Course, Enrollment schemas
  routes/               students, courses, enrollments REST routes
  middleware/errors.js  503 guard, 404 handler, central error handler
frontend/
  src/main.js           Creates the app with Pinia and Vue Router
  src/router/           Routes: /students, /courses, /enrollments, 404
  src/stores/           Pinia stores: students, courses, enrollments, notifications
  src/services/api.js   fetch wrapper for the REST API
  src/components/       Reusable UI: forms, fields, tables, status, and toasts
  src/views/            StudentsView, CoursesView, EnrollmentsView, NotFoundView
docs/ASSIGNMENT.md      Original assignment instructions
images/                 Reference screenshots from the starter template
```

## Troubleshooting

- **"The database is not available" / 503:** start MongoDB (step 1). The server reconnects by itself.
- **"The frontend has not been built yet":** run `npm run build`, then restart with `npm start`.
- **Port 3000 already in use:** change `PORT` in `backend/.env`.
