# Medical Clinic Portal

Web Programming project: a medical clinic portal with a React frontend, a Node.js + Express REST API and a PostgreSQL database (13 tables, 38 endpoints).

| Folder | What it is |
|---|---|
| `backend/` | REST API under `/api`, JWT login with refresh tokens, PostgreSQL |
| `View/` | React + Vite frontend |
| `docs/` | ER diagram, endpoint list, database guide, presentation prompt |

## Setup

You need Node.js 18+ and PostgreSQL (DBeaver optional).

### 1. Backend

```
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and set `DB_PASSWORD` to your PostgreSQL password. `.env` is git-ignored; never commit it.

Create the database, tables and demo data:

```
npm run db:reset
```

**This deletes all existing data** in `clinic_portal`. You should see `13 tables in clinic_portal`.

Start the API:

```
npm run dev
```

You should see `Connected to PostgreSQL`. Try `http://localhost:3000/api/doctors`.

### 2. Frontend

```
cd View
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend calls `http://localhost:3000/api` by default; set `VITE_API_URL` to change that.

### Demo accounts (password `Clinic@123`)

| Email | Role | What to try |
|---|---|---|
| sara.ali@mail.com | patient | Book a visit, reschedule/cancel, open a record, request a refill |
| dr.khan@clinic.com | doctor | Edit weekly schedule, write a record from an appointment, add diagnosis / prescription / lab test, approve refills |
| reception@clinic.com | staff | Confirm requests, book for patients, register walk-ins, record lab results |
| admin@clinic.com | admin | Add doctors and staff, edit any doctor's schedule |

To view the data in DBeaver, add a PostgreSQL connection to `localhost:5432`, database `clinic_portal`, user `postgres`.

## Roles

- **Patient:** register, book/reschedule/cancel appointments, view own records, lab results and prescriptions, request refills.
- **Doctor:** manage weekly schedule, view appointments, write medical records, add diagnoses, prescriptions and lab tests, approve refills.
- **Staff:** register walk-in patients, schedule appointments, record lab results.
- **Admin:** add doctors and staff, manage staff records and doctor schedules.

## Docs

- `docs/er-diagram.md`: ER diagram (Mermaid source), relationships, and what changed. `docs/er-diagram.html` renders it.
- `docs/endpoints.html`: all 38 endpoints with access rules. Open it in a browser and use Ctrl+P → Save as PDF.
- `docs/database.md`: how the database layer works (models, error codes, endpoint → function map).
- `docs/powerpoint-prompt.md`: prompt for generating the Stage 2 presentation.
