-- Medical Clinic Portal schema for MySQL 8.4 (matches docs/er-diagram.md)
-- Also runs on TiDB Cloud (MySQL-compatible hosting): the /*T! ... */ comments are read by
-- TiDB only, so ids stay 1, 2, 3, ... there too. MySQL ignores them.
-- Run order: schema.sql, then seed.sql (or: npm run db:reset).
-- In DBeaver / Workbench: open the file on the clinic_portal connection and run it as a script.
-- WARNING: drops and recreates all tables, so all data is lost.

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS refresh_token, lab_test, prescription_item, prescription,
  diagnosis, medical_record, appointment, staff, doctor_schedule, doctor,
  patient, clinic, users;
SET FOREIGN_KEY_CHECKS = 1;

-- Login accounts only; personal details live in patient / doctor / staff
CREATE TABLE users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(20)  NOT NULL,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_login    DATETIME,
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT chk_users_role CHECK (role IN ('patient', 'doctor', 'staff', 'admin'))
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

CREATE TABLE clinic (
  clinic_id  INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  phone      VARCHAR(20),
  email      VARCHAR(150),
  address    TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

-- user_id is nullable: staff can register walk-in patients without an account
CREATE TABLE patient (
  patient_id    INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NULL,
  first_name    VARCHAR(50) NOT NULL,
  last_name     VARCHAR(50) NOT NULL,
  date_of_birth DATE,
  gender        VARCHAR(10),
  phone         VARCHAR(20),
  email         VARCHAR(150),
  address       TEXT,
  blood_type    VARCHAR(5),
  allergies     TEXT,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_patient_user UNIQUE (user_id),
  CONSTRAINT fk_patient_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE SET NULL
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

CREATE TABLE doctor (
  doctor_id      INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  clinic_id      INT NOT NULL,
  first_name     VARCHAR(50) NOT NULL,
  last_name      VARCHAR(50) NOT NULL,
  specialization VARCHAR(100),
  phone          VARCHAR(20),
  license_number VARCHAR(50) NOT NULL,
  bio            TEXT,
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_doctor_user UNIQUE (user_id),
  CONSTRAINT uq_doctor_license UNIQUE (license_number),
  CONSTRAINT fk_doctor_user   FOREIGN KEY (user_id)   REFERENCES users (user_id),
  CONSTRAINT fk_doctor_clinic FOREIGN KEY (clinic_id) REFERENCES clinic (clinic_id)
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

-- Weekly working hours; availability = these slots minus booked appointments
CREATE TABLE doctor_schedule (
  schedule_id  INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id    INT NOT NULL,
  day_of_week  TINYINT NOT NULL,             -- 0 = Sunday ... 6 = Saturday
  start_time   TIME NOT NULL,
  end_time     TIME NOT NULL,
  slot_minutes SMALLINT NOT NULL DEFAULT 30,
  CONSTRAINT chk_schedule_day   CHECK (day_of_week BETWEEN 0 AND 6),
  CONSTRAINT chk_schedule_hours CHECK (end_time > start_time),
  CONSTRAINT chk_schedule_slot  CHECK (slot_minutes > 0),
  CONSTRAINT fk_schedule_doctor FOREIGN KEY (doctor_id) REFERENCES doctor (doctor_id) ON DELETE CASCADE
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

CREATE TABLE staff (
  staff_id   INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  clinic_id  INT NOT NULL,
  first_name VARCHAR(50) NOT NULL,
  last_name  VARCHAR(50) NOT NULL,
  position   VARCHAR(30),  -- receptionist / nurse / etc.
  phone      VARCHAR(20),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_staff_user UNIQUE (user_id),
  CONSTRAINT fk_staff_user   FOREIGN KEY (user_id)   REFERENCES users (user_id),
  CONSTRAINT fk_staff_clinic FOREIGN KEY (clinic_id) REFERENCES clinic (clinic_id)
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

CREATE TABLE appointment (
  appointment_id   INT AUTO_INCREMENT PRIMARY KEY,
  patient_id       INT NOT NULL,
  doctor_id        INT NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status           VARCHAR(20) NOT NULL DEFAULT 'requested',
  reason           TEXT,
  notes            TEXT,
  created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
  -- No double booking: one active appointment per doctor per slot.
  -- MySQL has no partial indexes, so this computed column is 1 for active appointments
  -- and NULL for cancelled ones. A unique index treats NULLs as distinct, so a
  -- cancelled slot can be booked again. The API never returns this column.
  slot_active      TINYINT AS (IF(status = 'cancelled', NULL, 1)) STORED,
  CONSTRAINT chk_appointment_status
    CHECK (status IN ('requested', 'scheduled', 'completed', 'cancelled', 'no_show')),
  CONSTRAINT uq_appointment_doctor_slot
    UNIQUE (doctor_id, appointment_date, appointment_time, slot_active),
  CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id) REFERENCES patient (patient_id),
  CONSTRAINT fk_appointment_doctor  FOREIGN KEY (doctor_id)  REFERENCES doctor (doctor_id)
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

CREATE TABLE medical_record (
  record_id      INT AUTO_INCREMENT PRIMARY KEY,
  patient_id     INT NOT NULL,
  doctor_id      INT NOT NULL,
  appointment_id INT NULL,
  visit_date     DATE NOT NULL,
  treatment_plan TEXT,
  notes          TEXT,
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_medical_record_appointment UNIQUE (appointment_id),
  CONSTRAINT fk_record_patient     FOREIGN KEY (patient_id)     REFERENCES patient (patient_id),
  CONSTRAINT fk_record_doctor      FOREIGN KEY (doctor_id)      REFERENCES doctor (doctor_id),
  CONSTRAINT fk_record_appointment FOREIGN KEY (appointment_id) REFERENCES appointment (appointment_id)
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

CREATE TABLE diagnosis (
  diagnosis_id INT AUTO_INCREMENT PRIMARY KEY,
  record_id    INT NOT NULL,
  icd_code     VARCHAR(10),
  description  TEXT NOT NULL,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_diagnosis_record FOREIGN KEY (record_id) REFERENCES medical_record (record_id) ON DELETE CASCADE
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

CREATE TABLE prescription (
  prescription_id INT AUTO_INCREMENT PRIMARY KEY,
  record_id       INT NOT NULL,
  status          VARCHAR(20) NOT NULL DEFAULT 'active',
  refills_allowed SMALLINT NOT NULL DEFAULT 0,
  notes           TEXT,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_prescription_status
    CHECK (status IN ('active', 'refill_requested', 'refill_approved', 'refill_denied', 'expired')),
  CONSTRAINT chk_prescription_refills CHECK (refills_allowed >= 0),
  CONSTRAINT fk_prescription_record FOREIGN KEY (record_id) REFERENCES medical_record (record_id) ON DELETE CASCADE
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

CREATE TABLE prescription_item (
  item_id         INT AUTO_INCREMENT PRIMARY KEY,
  prescription_id INT NOT NULL,
  medication_name VARCHAR(100) NOT NULL,
  dosage          VARCHAR(50),
  frequency       VARCHAR(50),
  duration        VARCHAR(50),
  instructions    TEXT,
  CONSTRAINT fk_item_prescription FOREIGN KEY (prescription_id) REFERENCES prescription (prescription_id) ON DELETE CASCADE
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

CREATE TABLE lab_test (
  lab_test_id INT AUTO_INCREMENT PRIMARY KEY,
  record_id   INT NOT NULL,
  test_name   VARCHAR(100) NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'ordered',
  test_date   DATE,
  result      TEXT,
  notes       TEXT,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_lab_test_status CHECK (status IN ('ordered', 'completed')),
  CONSTRAINT fk_lab_test_record FOREIGN KEY (record_id) REFERENCES medical_record (record_id) ON DELETE CASCADE
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

-- Backs /auth/refresh and /auth/logout (logout = set revoked_at)
CREATE TABLE refresh_token (
  token_id   INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  revoked_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_refresh_token_hash UNIQUE (token_hash),
  CONSTRAINT fk_token_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE
) ENGINE = InnoDB /*T! AUTO_ID_CACHE=1 */;

-- Lookup indexes. MySQL already indexes every foreign key column on its own;
-- these cover the common "by person, by date" lists.
CREATE INDEX idx_schedule_doctor_day ON doctor_schedule (doctor_id, day_of_week);
CREATE INDEX idx_appointment_patient ON appointment (patient_id, appointment_date);
CREATE INDEX idx_appointment_doctor  ON appointment (doctor_id, appointment_date);
CREATE INDEX idx_record_patient      ON medical_record (patient_id, visit_date);
