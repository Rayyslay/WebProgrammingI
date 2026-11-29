# Prompt: Medical Clinic Portal ER diagram

Copy everything inside the box below into a new Claude chat (claude.ai) and send it.

````text
Create an entity-relationship (ER) diagram for my university Web Programming project, the "Medical Clinic Portal" (product name: CarePoint). It is a PostgreSQL database with exactly 13 tables. The diagram goes on a presentation slide and in our project docs, so it must be accurate, readable, and exactly match the schema below.

## What I need back

1. A rendered diagram as an artifact (SVG or HTML) at 1600 × 900, landscape, white background, crisp text, no blur. Use crow's-foot notation.
2. The same diagram as Mermaid `erDiagram` code in a code block, so I can edit it later at mermaid.live.
3. A short relationship table (Relationship | Cardinality | Meaning) under the diagram.

## Accuracy rules (most important)

- Show exactly these 13 tables. No others: no billing, invoices, payments, departments, medications, consultations, notifications, documents or audit logs.
- Use the exact table and column names below (lowercase, snake_case). Do not rename, merge or invent columns.
- Mark every primary key PK, foreign key FK and unique column UK. Show nullability where I note it.
- Draw exactly the 16 relationships listed, with the cardinalities given. Do not add a relationship between users and clinic (the admin role covers clinic management).
- Before giving me the result, check it against this prompt: 13 tables, 16 relationships, every FK drawn, every cardinality as listed. Tell me the check passed.

## Tables (type, name, constraints)

users (login accounts only; personal details live in patient / doctor / staff)
- int user_id PK
- string email UK, not null
- string password_hash, not null
- string role, not null, one of: patient | doctor | staff | admin
- timestamp created_at
- timestamp last_login

refresh_token (backs refresh and logout; logout sets revoked_at)
- int token_id PK
- int user_id FK → users.user_id, not null
- string token_hash UK, not null
- timestamp expires_at, not null
- timestamp revoked_at, nullable
- timestamp created_at

clinic
- int clinic_id PK
- string name, not null
- string phone
- string email
- string address
- timestamp created_at

patient (user_id is nullable: walk-in patients registered by staff have no account)
- int patient_id PK
- int user_id FK → users.user_id, UK, nullable
- string first_name, not null
- string last_name, not null
- date date_of_birth
- string gender
- string phone
- string email
- string address
- string blood_type
- string allergies
- timestamp created_at

doctor
- int doctor_id PK
- int user_id FK → users.user_id, UK, not null
- int clinic_id FK → clinic.clinic_id, not null
- string first_name, not null
- string last_name, not null
- string specialization
- string phone
- string license_number UK, not null
- string bio
- timestamp created_at

doctor_schedule (weekly working hours; free slots = these hours minus booked appointments)
- int schedule_id PK
- int doctor_id FK → doctor.doctor_id, not null
- int day_of_week, not null, 0 = Sunday … 6 = Saturday
- time start_time, not null
- time end_time, not null (must be after start_time)
- int slot_minutes, not null, default 30

staff
- int staff_id PK
- int user_id FK → users.user_id, UK, not null
- int clinic_id FK → clinic.clinic_id, not null
- string first_name, not null
- string last_name, not null
- string position (receptionist, nurse, …)
- string phone
- timestamp created_at

appointment
- int appointment_id PK
- int patient_id FK → patient.patient_id, not null
- int doctor_id FK → doctor.doctor_id, not null
- date appointment_date, not null
- time appointment_time, not null
- string status, not null, default requested, one of: requested | scheduled | completed | cancelled | no_show
- string reason
- string notes
- timestamp created_at
- Rule: unique (doctor_id, appointment_date, appointment_time) among non-cancelled appointments, so no double booking. Show this as a small note on the table.

medical_record
- int record_id PK
- int patient_id FK → patient.patient_id, not null
- int doctor_id FK → doctor.doctor_id, not null
- int appointment_id FK → appointment.appointment_id, UK, nullable
- date visit_date, not null
- string treatment_plan
- string notes
- timestamp created_at

diagnosis
- int diagnosis_id PK
- int record_id FK → medical_record.record_id, not null
- string icd_code
- string description, not null
- timestamp created_at

prescription
- int prescription_id PK
- int record_id FK → medical_record.record_id, not null
- string status, not null, default active, one of: active | refill_requested | refill_approved | refill_denied | expired
- int refills_allowed, not null, default 0
- string notes
- timestamp created_at

prescription_item
- int item_id PK
- int prescription_id FK → prescription.prescription_id, not null
- string medication_name, not null
- string dosage
- string frequency
- string duration
- string instructions

lab_test
- int lab_test_id PK
- int record_id FK → medical_record.record_id, not null
- string test_name, not null
- string status, not null, default ordered, one of: ordered | completed
- date test_date
- string result
- string notes
- timestamp created_at

## Relationships (exactly 16)

| # | From | To | Cardinality | Label | Meaning |
|---|---|---|---|---|---|
| 1 | users | patient | 1 to 0..1 | has profile | An account has at most one patient profile; walk-in patients have no account |
| 2 | users | doctor | 1 to 0..1 | has profile | Every doctor has exactly one account |
| 3 | users | staff | 1 to 0..1 | has profile | Every staff member has exactly one account |
| 4 | users | refresh_token | 1 to 0..* | holds | One token per signed-in device |
| 5 | clinic | doctor | 1 to 0..* | employs | |
| 6 | clinic | staff | 1 to 0..* | employs | |
| 7 | doctor | doctor_schedule | 1 to 0..* | works | Weekly working hours |
| 8 | patient | appointment | 1 to 0..* | books | |
| 9 | doctor | appointment | 1 to 0..* | attends | |
| 10 | patient | medical_record | 1 to 0..* | has | |
| 11 | doctor | medical_record | 1 to 0..* | writes | |
| 12 | appointment | medical_record | 0..1 to 0..1 | produces | A completed visit produces at most one record; a record may exist without an appointment |
| 13 | medical_record | diagnosis | 1 to 0..* | includes | |
| 14 | medical_record | prescription | 1 to 0..* | includes | |
| 15 | medical_record | lab_test | 1 to 0..* | orders | |
| 16 | prescription | prescription_item | 1 to 1..* | contains | A prescription lists one or more medicines |

Mermaid notation for these: `||--o|` for 1 to 0..1, `||--o{` for 1 to 0..*, `|o--o|` for 0..1 to 0..1, `||--|{` for 1 to 1..*.

## Layout

Group the tables into four areas, laid out left to right in the order a visit happens:

1. Accounts: users, refresh_token
2. Clinic and people: clinic, doctor, doctor_schedule, staff, patient
3. Scheduling: appointment
4. Clinical: medical_record, diagnosis, prescription, prescription_item, lab_test

- Put users at the left edge with its three "has profile" lines fanning out to patient, doctor and staff.
- Put medical_record near the centre-right with diagnosis, prescription and lab_test around it, and prescription_item next to prescription.
- Minimise crossing lines. Route lines around tables, never through them, and keep every relationship label next to its own line.
- Each table box: the table name as a header row, then one row per column with type, name and PK/FK/UK marker. Keep columns aligned.
- Smallest text at least 11px at 1600 × 900.

## Visual style (matches the app)

- White background; table header rows in dark ink blue #14233D with white text; table body white with #DCE2EA row dividers; lines and labels in #3A475C.
- Tint the header of each group lightly so the four areas read at a glance (keep text contrast at least 4.5:1).
- One sans-serif font throughout (Public Sans if available, otherwise system sans-serif). No gradients, no shadows, no icons, no decorative flourishes.
- Title at top left: "Medical Clinic Portal: ER diagram"; subtitle: "PostgreSQL, 13 tables, 16 relationships".
````
