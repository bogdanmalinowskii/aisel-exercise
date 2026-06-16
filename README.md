# Aisel Health — Patients Management System

Full-stack take-home assignment for Aisel Health: a role-aware patient management app with a **Next.js** frontend, **NestJS** API, and **PostgreSQL** database, runnable locally via **Docker Compose**.

## Live demo

> _Not deployed._ This repository is intended to run locally. See [Quick start](#quick-start-docker--recommended) below.

---

## Quick start (Docker — recommended)

**Prerequisites:** [Docker Desktop](https://www.docker.com/products/docker-desktop/)

```bash
git clone https://github.com/bogdanmalinowskii/aisel-exercise.git
cd aisel-exercise
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:3001 |
| PostgreSQL | `localhost:5432` |

On first start, the backend automatically runs Prisma migrations and seeds demo data.

### Demo credentials

| Role | Email | Password | Permissions |
|------|-------|----------|-------------|
| **Admin** | `admin@aisel.co` | `admin123` | Create, read, update, delete patients |
| **Clinician** | `clinician@aisel.co` | `user123` | Read-only |

---

## Local development (without Docker for app services)

Useful when iterating on frontend or backend code with hot reload.

### 1. Start PostgreSQL

```bash
docker compose up postgres -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

API: http://localhost:3001

### 3. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

App: http://localhost:3000

---

## What was built (scope checklist)

### Authentication & authorization

| Requirement | Status | Notes |
|-------------|--------|-------|
| Email/password login | ✅ | `POST /auth/login` |
| JWT persisted client-side | ✅ | Zustand + `localStorage` |
| Token expiry handling | ✅ | JWT `exp` claim; auto-logout on 401 |
| Route protection | ✅ | Client-side `AuthGuard` on `/patients` |
| Admin CRUD / User read-only | ✅ | Enforced in **backend guards** + UI gating |
| 401 / 403 responses | ✅ | JWT guard + roles guard |

### Patients experience

| Requirement | Status | Notes |
|-------------|--------|-------|
| Data table with search | ✅ | Server-side search across name, email, phone |
| Sort | ✅ | UI: last name, email, DOB. API also supports `firstName`, `createdAt` |
| Pagination | ✅ | Server-side; configurable page size (5/10/20/50) |
| Loading skeleton | ✅ | Table skeleton rows |
| Error + retry | ✅ | Error banner with retry button |
| Empty state | ✅ | Contextual copy for search vs. no data |
| Row actions gated by role | ✅ | Edit/delete hidden for clinicians |
| Create/edit form + validation | ✅ | Zod + react-hook-form |
| Optimistic updates + rollback | ✅ | `patients-store.ts` |
| Detail view | ✅ | Modal with full record |

### Design & UX

| Requirement | Status | Notes |
|-------------|--------|-------|
| Light + dark theme | ✅ | Zustand theme store + CSS design tokens |
| Semantic color palette | ✅ | Brand, success, warning, error, neutral in `globals.css` |
| Responsive table | ✅ | Columns collapse on smaller breakpoints |
| Micro-interactions | ✅ | Hover/focus states, transitions, dialog motion |

### Backend

| Requirement | Status | Notes |
|-------------|--------|-------|
| Modular NestJS structure | ✅ | `auth`, `patients`, `prisma` modules |
| REST API per contract | ✅ | All 6 endpoints implemented |
| Prisma + PostgreSQL | ✅ | Migrations + seed |
| bcrypt password hashing | ✅ | |
| DTO validation | ✅ | `class-validator` |
| Pagination / search / sort | ✅ | Query params on `GET /patients` |
| Simulated latency & failures | ✅ | Global interceptor (~200–800ms, ~4% fail rate) |
| Unit tests | ✅ | Auth + patients services |
| Integration tests | ✅ | E2E smoke tests (401 paths) |

### Bonus

| Item | Status |
|------|--------|
| Docker Compose | ✅ |
| Cloud hosting | ❌ Not deployed |
| Frontend tests | ❌ Not added |

---

## What I deliberately did not build

Prioritised depth over breadth within tight timeline:

1. **Cloud deployment** — Docker-first local setup; no hosted URL.
2. **Frontend test suite** — Backend tests cover core service/auth logic; UI tested manually.
3. **TanStack Query** — Server state lives in Zustand stores + a thin `fetch` wrapper. Sufficient for one resource; would adopt React Query if the app grew.
4. **`GET /patients/:id` on the frontend** — Detail modal uses row data already in the list response.
5. **`firstName` sort in the UI** — API supports it; table exposes sort on last name (Patient column), email, and DOB.
6. **Next.js middleware auth** — Client-side `AuthGuard` with hydration guard; simpler for a SPA-style flow.
7. **ESLint / Prettier configs** — Scripts exist but configs were not added; TypeScript strict mode is on for the backend.
8. **Rate limiting / caching** — Out of scope for the assignment's core evaluation criteria.

---

### Project structure

```
Aisel/
├── backend/
│   ├── prisma/              # Schema, migrations, seed
│   ├── src/
│   │   ├── auth/            # Login, JWT strategy, guards
│   │   ├── patients/        # CRUD, DTOs, service, controller
│   │   ├── prisma/          # Prisma module
│   │   └── common/          # Latency/failure interceptor
│   └── test/                # E2E tests
├── frontend/
│   ├── app/                 # Next.js App Router pages
│   ├── components/          # Feature + shadcn/ui primitives
│   └── lib/                 # API client, stores, types
└── docker-compose.yml
```

---

## API reference

### `POST /auth/login`

```json
// Request
{ "email": "admin@aisel.co", "password": "admin123" }

// Response
{ "token": "<jwt>", "user": { "email": "admin@aisel.co", "role": "admin" } }
```

### `GET /patients`

Query params: `page`, `limit`, `search`, `sortField`, `sortOrder`

```json
// Response
{
  "data": [/* Patient[] */],
  "page": 1,
  "limit": 10,
  "total": 15
}
```

### Patient shape

```typescript
{
  id: string
  firstName: string
  lastName: string
  email: string
  phoneNumber: string
  dob: string          // YYYY-MM-DD
  createdAt: string    // ISO
  updatedAt: string    // ISO
}
```

### All endpoints

| Method | Path | Auth | Role |
|--------|------|------|------|
| `POST` | `/auth/login` | — | Any |
| `GET` | `/patients` | JWT | Admin, User |
| `GET` | `/patients/:id` | JWT | Admin, User |
| `POST` | `/patients` | JWT | Admin |
| `PUT` | `/patients/:id` | JWT | Admin |
| `DELETE` | `/patients/:id` | JWT | Admin |

---

## Key design decisions

### Auth: real JWT, not mock tokens

The assignment allows mock tokens; this implementation uses **real JWTs** signed by the backend with bcrypt-hashed passwords in PostgreSQL. Authorization is enforced server-side — the UI hides actions for clinicians, but the API returns **403** if they attempt mutations.

### Optimistic updates

Create, update, and delete apply optimistic UI changes in `frontend/lib/patients-store.ts` and roll back to the previous state if the API call fails. The list is then re-fetched from the server on success.

### Resilience against flaky API

A global `LatencyInterceptor` adds 200–800ms delay and a ~4% random failure rate (`SIMULATED_FAIL_RATE`). The frontend handles this with error states, retry, and optimistic rollback.

### Theming

Light/dark mode via a Zustand theme store and CSS custom properties in `globals.css` (Aisel brand palette: teal primary, navy accent). System font stack for offline/Docker build compatibility.

---

## Testing

```bash
# Backend unit tests (auth + patients services)
cd backend && npm test

# Backend e2e tests (401 smoke tests)
cd backend && npm run test:e2e
```

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | — |
| `JWT_SECRET` | JWT signing secret | — |
| `JWT_EXPIRES_IN` | Token lifetime | `1h` |
| `PORT` | API port | `3001` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:3000` |
| `SIMULATED_FAIL_RATE` | Random failure probability | `0.04` |

### Frontend (`frontend/.env.local`)

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend base URL | `http://localhost:3001` |

See `.env.example` files in each directory.

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Zustand, Zod, react-hook-form |
| Backend | NestJS 11, Prisma 6, PostgreSQL 16, JWT, bcrypt, class-validator |
| Infrastructure | Docker Compose |

---