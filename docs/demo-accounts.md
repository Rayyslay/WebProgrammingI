# Demo accounts and seeded data

`npm run db:reset` (in `backend/`) loads this data from `backend/database/seed.sql`. Running it again restores everything below and deletes anything added since.

**Every account's password is `Clinic@123`.**

## Accounts

| # | Email | Role | Who they are | Sees in the portal |
|---|---|---|---|---|
| 1 | admin@clinic.com | Admin | Clinic administrator (no personal profile) | Doctors, staff and clinic, all patients, all appointments, every doctor's schedule |
| 2 | dr.khan@clinic.com | Doctor | Dr. Omar Khan, General Practice | Own appointments, own weekly schedule, patients and their records |
| 3 | dr.lee@clinic.com | Doctor | Dr. Mina Lee, Cardiology | Same as Dr. Khan, for her own appointments |
| 4 | reception@clinic.com | Staff | Lina Haddad, receptionist | All appointments, patients (including walk-ins), doctors, lab results entry |
| 5 | sara.ali@mail.com | Patient | Sara Ali | Own appointments, booking, own medical records, refill requests |

John Smith is also a patient, but a **walk-in with no login account**. Staff registered him at the desk, so he appears in the patient list but cannot sign in.

## Profiles

### Doctors

| Doctor | Specialization | Licence | Works | Slots |
|---|---|---|---|---|
| Dr. Omar Khan (doctor 1) | General Practice | LIC-1001 | Monday and Wednesday, 09:00–13:00 | 30 minutes |
| Dr. Mina Lee (doctor 2) | Cardiology | LIC-1002 | Tuesday and Thursday, 14:00–18:00 | 30 minutes |

Both work at **City Health Clinic**, 12 Main Street, 555-0100.

### Staff

| Staff member | Position | Phone |
|---|---|---|
| Lina Haddad (staff 1) | Receptionist | 555-0120 |

### Patients

| Patient | Account | Born | Blood type | Allergies |
|---|---|---|---|---|
| Sara Ali (patient 1) | sara.ali@mail.com | 12 April 1998 | O+ | Penicillin |
| John Smith (patient 2) | none (walk-in) | 30 September 1975 | A- | none recorded |

## Appointments

| # | Patient | Doctor | Date and time | Status | Reason |
|---|---|---|---|---|---|
| 1 | Sara Ali | Dr. Khan | Mon 9 Nov 2026, 09:30 | Completed | Persistent cough |
| 2 | John Smith | Dr. Lee | Tue 10 Nov 2026, 14:00 | Scheduled | Chest pain follow-up |
| 3 | Sara Ali | Dr. Lee | Tue 10 Nov 2026, 14:00 | Cancelled | Blood pressure check |
| 4 | Sara Ali | Dr. Khan | Mon 16 Nov 2026, 10:00 | Requested | Follow-up visit |

Appointments 2 and 3 share the same doctor and time on purpose: a cancelled appointment frees its slot, so the double-booking rule allows it.

## Medical record

Sara Ali's visit with Dr. Khan on 9 November 2026 (record 1, from appointment 1):

- **Diagnosis:** Acute bronchitis (ICD J20.9)
- **Treatment plan:** Rest, fluids, antibiotics for 3 days
- **Notes:** Patient allergic to penicillin: prescribed azithromycin.
- **Prescription** (active, 1 refill allowed; "Finish the full course of antibiotics."):
  - Azithromycin 500 mg, once daily for 3 days, take after a meal
  - Paracetamol 500 mg, every 6 hours as needed for 5 days, do not exceed 4 doses a day
- **Lab tests:**
  - Complete Blood Count: completed 9 Nov 2026, result Normal
  - Chest X-ray: ordered, no result yet

## Things to try

| Sign in as | Try |
|---|---|
| sara.ali@mail.com | Book a visit with Dr. Khan on a Monday or Wednesday; open the 9 November record; request a refill of the prescription |
| reception@clinic.com | Confirm Sara's requested appointment (4); register a walk-in patient; enter the Chest X-ray result |
| dr.khan@clinic.com | Approve Sara's refill request; write a record for a visit; add a diagnosis, prescription or lab test; change your weekly hours |
| admin@clinic.com | Add a doctor or staff member; edit any doctor's schedule |
