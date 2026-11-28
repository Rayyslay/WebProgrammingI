
-- =====================================================
-- MEDICAL CLINIC PORTAL DATABASE
-- =====================================================

DROP DATABASE IF EXISTS medical_clinic_portal;

CREATE DATABASE medical_clinic_portal
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE medical_clinic_portal;

-- =====================================================
-- 1. USERS
-- =====================================================

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    role ENUM('admin', 'doctor', 'patient', 'receptionist')
        NOT NULL DEFAULT 'patient',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================
-- 2. DEPARTMENTS
-- =====================================================

CREATE TABLE departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================
-- 3. DOCTORS
-- =====================================================

CREATE TABLE doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    department_id INT,
    specialization VARCHAR(150) NOT NULL,
    license_number VARCHAR(100) UNIQUE,
    bio TEXT,
    consultation_fee DECIMAL(10,2) NOT NULL DEFAULT 0,

    FOREIGN KEY (user_id)
        REFERENCES users(id),

    FOREIGN KEY (department_id)
        REFERENCES departments(id)
        ON DELETE SET NULL
) ENGINE=InnoDB;

-- =====================================================
-- 4. PATIENTS
-- =====================================================

CREATE TABLE patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    date_of_birth DATE,
    gender ENUM('female', 'male', 'other', 'prefer_not_to_say'),
    blood_type VARCHAR(5),
    address TEXT,
    emergency_contact_name VARCHAR(150),
    emergency_contact_phone VARCHAR(30),
    allergies TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
) ENGINE=InnoDB;

-- =====================================================
-- 5. DOCTOR SCHEDULES
-- =====================================================

CREATE TABLE doctor_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_id INT NOT NULL,
    day_of_week TINYINT UNSIGNED NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    slot_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 30,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,

    FOREIGN KEY (doctor_id)
        REFERENCES doctors(id)
        ON DELETE CASCADE,

    CHECK (day_of_week BETWEEN 0 AND 6),
    CHECK (end_time > start_time)
) ENGINE=InnoDB;

-- =====================================================
-- 6. APPOINTMENTS
-- =====================================================

CREATE TABLE appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_at DATETIME NOT NULL,
    duration_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 30,
    reason VARCHAR(500),
    status ENUM(
        'pending',
        'confirmed',
        'completed',
        'cancelled',
        'no_show'
    ) NOT NULL DEFAULT 'pending',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (patient_id)
        REFERENCES patients(id),

    FOREIGN KEY (doctor_id)
        REFERENCES doctors(id),

    FOREIGN KEY (created_by)
        REFERENCES users(id)
        ON DELETE SET NULL,

    INDEX idx_appointments_doctor_time
        (doctor_id, appointment_at),

    INDEX idx_appointments_patient_time
        (patient_id, appointment_at)
) ENGINE=InnoDB;

-- =====================================================
-- 7. CONSULTATIONS
-- =====================================================

CREATE TABLE consultations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT NOT NULL UNIQUE,
    doctor_id INT NOT NULL,
    patient_id INT NOT NULL,
    chief_complaint TEXT,
    examination_notes TEXT,
    treatment_plan TEXT,
    follow_up_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (appointment_id)
        REFERENCES appointments(id),

    FOREIGN KEY (doctor_id)
        REFERENCES doctors(id),

    FOREIGN KEY (patient_id)
        REFERENCES patients(id)
) ENGINE=InnoDB;

-- =====================================================
-- 8. MEDICAL RECORDS
-- =====================================================

CREATE TABLE medical_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT,
    record_type VARCHAR(80) NOT NULL,
    title VARCHAR(180) NOT NULL,
    details TEXT NOT NULL,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (patient_id)
        REFERENCES patients(id),

    FOREIGN KEY (doctor_id)
        REFERENCES doctors(id)
        ON DELETE SET NULL,

    INDEX idx_records_patient_date
        (patient_id, recorded_at)
) ENGINE=InnoDB;

-- =====================================================
-- 9. DIAGNOSES
-- =====================================================

CREATE TABLE diagnoses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    consultation_id INT,
    code VARCHAR(40),
    description VARCHAR(500) NOT NULL,
    diagnosed_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (patient_id)
        REFERENCES patients(id),

    FOREIGN KEY (doctor_id)
        REFERENCES doctors(id),

    FOREIGN KEY (consultation_id)
        REFERENCES consultations(id)
        ON DELETE SET NULL
) ENGINE=InnoDB;

-- =====================================================
-- 10. MEDICATIONS
-- =====================================================

CREATE TABLE medications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(180) NOT NULL,
    strength VARCHAR(80),
    form VARCHAR(80),
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    INDEX idx_medications_name (name)
) ENGINE=InnoDB;

-- =====================================================
-- 11. PRESCRIPTIONS
-- =====================================================

CREATE TABLE prescriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    consultation_id INT,
    medication_id INT NOT NULL,
    dosage VARCHAR(120) NOT NULL,
    frequency VARCHAR(120) NOT NULL,
    duration VARCHAR(120),
    instructions TEXT,
    prescribed_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (patient_id)
        REFERENCES patients(id),

    FOREIGN KEY (doctor_id)
        REFERENCES doctors(id),

    FOREIGN KEY (consultation_id)
        REFERENCES consultations(id)
        ON DELETE SET NULL,

    FOREIGN KEY (medication_id)
        REFERENCES medications(id)
) ENGINE=InnoDB;

-- =====================================================
-- 12. LAB ORDERS
-- =====================================================

CREATE TABLE lab_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    test_name VARCHAR(180) NOT NULL,
    instructions TEXT,
    status ENUM(
        'ordered',
        'sample_collected',
        'processing',
        'completed',
        'cancelled'
    ) NOT NULL DEFAULT 'ordered',
    ordered_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (patient_id)
        REFERENCES patients(id),

    FOREIGN KEY (doctor_id)
        REFERENCES doctors(id)
) ENGINE=InnoDB;

-- =====================================================
-- 13. LAB RESULTS
-- =====================================================

CREATE TABLE lab_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lab_order_id INT NOT NULL UNIQUE,
    result_text TEXT NOT NULL,
    attachment_path VARCHAR(500),
    resulted_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (lab_order_id)
        REFERENCES lab_orders(id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================================================
-- 14. PATIENT DOCUMENTS
-- =====================================================

CREATE TABLE patient_documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    uploaded_by INT NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    stored_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(120) NOT NULL,
    size_bytes BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (patient_id)
        REFERENCES patients(id),

    FOREIGN KEY (uploaded_by)
        REFERENCES users(id)
) ENGINE=InnoDB;

-- =====================================================
-- 15. INVOICES
-- =====================================================

CREATE TABLE invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    appointment_id INT,
    invoice_number VARCHAR(40) NOT NULL UNIQUE,
    amount DECIMAL(10,2) NOT NULL,
    status ENUM(
        'unpaid',
        'partially_paid',
        'paid',
        'void'
    ) NOT NULL DEFAULT 'unpaid',
    issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    due_at DATE,

    FOREIGN KEY (patient_id)
        REFERENCES patients(id),

    FOREIGN KEY (appointment_id)
        REFERENCES appointments(id)
        ON DELETE SET NULL,

    CHECK (amount >= 0)
) ENGINE=InnoDB;

-- =====================================================
-- 16. PAYMENTS
-- =====================================================

CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    method ENUM(
        'cash',
        'card',
        'bank_transfer',
        'other'
    ) NOT NULL,
    reference VARCHAR(150),
    paid_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (invoice_id)
        REFERENCES invoices(id),

    CHECK (amount > 0)
) ENGINE=InnoDB;

-- =====================================================
-- 17. NOTIFICATIONS
-- =====================================================

CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(180) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    INDEX idx_notifications_user (user_id, is_read)
) ENGINE=InnoDB;

-- =====================================================
-- 18. AUDIT LOGS
-- =====================================================

CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(80),
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE SET NULL
) ENGINE=InnoDB;

-- =====================================================
-- VERIFY DATABASE TABLES
-- =====================================================

SHOW TABLES;





















USE medical_clinic_portal;

START TRANSACTION;

-- =====================================================
-- 1. DEPARTMENTS
-- =====================================================

INSERT INTO departments (id, name, description) VALUES
(1, 'Cardiology', 'Heart and cardiovascular care'),
(2, 'Dermatology', 'Skin, hair and nail care'),
(3, 'Neurology', 'Nervous system care'),
(4, 'Pediatrics', 'Medical care for children'),
(5, 'Orthopedics', 'Bone, joint and muscle care'),
(6, 'General Medicine', 'General medical consultations'),
(7, 'Gynecology', 'Women health services'),
(8, 'Ophthalmology', 'Eye care');

-- =====================================================
-- 2. USERS
-- =====================================================
-- Replace YOUR_BCRYPT_HASH with a real bcrypt hash.

INSERT INTO users
(id, full_name, email, password_hash, phone, role, is_active)
VALUES
(2, 'Dr. John Smith', 'john.smith@clinic.com', '$2b$10$LTluwkKgSvG007MTObE6pOEcRr3V690JjgkIjqG/KSegH/lsJhBOa', '701111112', 'doctor', 1),
(3, 'Dr. Sarah Johnson', 'sarah.johnson@clinic.com', '$2b$10$LTluwkKgSvG007MTObE6pOEcRr3V690JjgkIjqG/KSegH/lsJhBOa', '701111113', 'doctor', 1),
(4, 'Mary Williams', 'mary.williams@clinic.com', '$2b$10$LTluwkKgSvG007MTObE6pOEcRr3V690JjgkIjqG/KSegH/lsJhBOa', '701111114', 'patient', 1),
(5, 'Receptionist Emily', 'emily@clinic.com', '$2b$10$LTluwkKgSvG007MTObE6pOEcRr3V690JjgkIjqG/KSegH/lsJhBOa', '701111115', 'receptionist', 1),
(6, 'Michael Brown', 'michael.brown@clinic.com', '$2b$10$LTluwkKgSvG007MTObE6pOEcRr3V690JjgkIjqG/KSegH/lsJhBOa', '701111116', 'patient', 1);

-- =====================================================
-- 3. DOCTORS
-- =====================================================

INSERT INTO doctors
(id, user_id, department_id, specialization, license_number, bio, consultation_fee)
VALUES
(1, 2, 1, 'Cardiologist', 'DOC-CARD-001',
 'Specialist in cardiovascular diseases and heart health.', 50.00),

(2, 3, 2, 'Dermatologist', 'DOC-DERM-002',
 'Specialist in skin conditions and dermatological treatments.', 40.00);

-- =====================================================
-- 4. PATIENTS
-- =====================================================

INSERT INTO patients
(id, user_id, date_of_birth, gender, blood_type, address,
 emergency_contact_name, emergency_contact_phone, allergies)
VALUES
(2, 4, '2000-05-15', 'Female', 'A+',
 'Beirut, Lebanon', 'Anna Williams', '701222222', 'Penicillin'),

(3, 6, '1995-09-20', 'Male', 'O+',
 'Baabda, Lebanon', 'David Brown', '701333333', 'None');

-- =====================================================
-- 5. DOCTOR SCHEDULES
-- =====================================================

INSERT INTO doctor_schedules
(id, doctor_id, day_of_week, start_time, end_time, slot_minutes, is_available)
VALUES
(1, 1, 1, '09:00:00', '13:00:00', 30, 1),
(2, 1, 3, '09:00:00', '13:00:00', 30, 1),
(3, 1, 5, '14:00:00', '18:00:00', 30, 1),
(4, 2, 2, '09:00:00', '13:00:00', 30, 1),
(5, 2, 4, '09:00:00', '13:00:00', 30, 1),
(6, 2, 6, '10:00:00', '14:00:00', 30, 1);

-- =====================================================
-- 6. APPOINTMENTS
-- Patient IDs: 2 and 3
-- Receptionist user ID: 5
-- =====================================================

INSERT INTO appointments
(id, patient_id, doctor_id, appointment_at, duration_minutes,
 reason, status, created_by)
VALUES
(1, 2, 1, '2026-11-30 09:00:00', 30,
 'Regular heart checkup', 'confirmed', 5),

(2, 3, 2, '2026-12-01 10:00:00', 30,
 'Skin irritation and rash', 'confirmed', 5),

(3, 2, 2, '2026-11-20 11:00:00', 30,
 'Skin consultation', 'completed', 5),

(4, 3, 1, '2026-11-15 09:30:00', 30,
 'Chest discomfort evaluation', 'completed', 5);

-- =====================================================
-- 7. CONSULTATIONS
-- =====================================================

INSERT INTO consultations
(id, appointment_id, doctor_id, patient_id, chief_complaint,
 examination_notes, treatment_plan, follow_up_date)
VALUES
(1, 3, 2, 2,
 'Skin irritation on arms',
 'Mild skin redness observed. No signs of infection.',
 'Apply prescribed topical cream twice daily.',
 '2026-12-05'),

(2, 4, 1, 3,
 'Occasional chest discomfort',
 'Patient evaluated. ECG findings require follow-up.',
 'Continue monitoring and follow prescribed treatment.',
 '2026-12-10');

-- =====================================================
-- 8. MEDICAL RECORDS
-- =====================================================

INSERT INTO medical_records
(id, patient_id, doctor_id, record_type, title, details, recorded_at)
VALUES
(1, 2, 2, 'consultation', 'Dermatology Consultation',
 'Patient reported skin irritation. Mild redness observed.',
 '2026-11-20 11:30:00'),

(2, 3, 1, 'consultation', 'Cardiology Consultation',
 'Patient reported occasional chest discomfort. Further monitoring recommended.',
 '2026-11-15 10:00:00'),

(3, 2, 2, 'general', 'Patient Medical History',
 'Patient has reported a penicillin allergy.',
 '2026-11-20 11:45:00');

-- =====================================================
-- 9. DIAGNOSES
-- =====================================================

INSERT INTO diagnoses
(id, patient_id, doctor_id, consultation_id, code, description, diagnosed_at)
VALUES
(1, 2, 2, 1, 'L30.9',
 'Dermatitis, unspecified',
 '2026-11-20 11:35:00'),

(2, 3, 1, 2, 'R07.89',
 'Other chest pain',
 '2026-11-15 10:05:00');

-- =====================================================
-- 10. MEDICATIONS
-- =====================================================

INSERT INTO medications
(id, name, strength, form, description, is_active)
VALUES
(1, 'Paracetamol', '500 mg', 'Tablet', 'Pain and fever relief', 1),
(2, 'Ibuprofen', '200 mg', 'Tablet', 'Anti-inflammatory medication', 1),
(3, 'Amoxicillin', '500 mg', 'Capsule', 'Antibiotic', 1),
(4, 'Cetirizine', '10 mg', 'Tablet', 'Antihistamine', 1),
(5, 'Omeprazole', '20 mg', 'Capsule', 'Acid reduction medication', 1);

-- =====================================================
-- 11. PRESCRIPTIONS
-- =====================================================

INSERT INTO prescriptions
(id, patient_id, doctor_id, consultation_id, medication_id,
 dosage, frequency, duration, instructions)
VALUES
(1, 2, 2, 1, 4,
 '10 mg', 'Once daily', '7 days',
 'Take as directed by the doctor.'),

(2, 3, 1, 2, 1,
 '500 mg', 'As needed', '3 days',
 'Use as directed by the doctor.');

-- =====================================================
-- 12. LAB ORDERS
-- =====================================================

INSERT INTO lab_orders
(id, patient_id, doctor_id, test_name, instructions, status)
VALUES
(1, 3, 1, 'Complete Blood Count',
 'Routine blood analysis.', 'completed'),

(2, 3, 1, 'Lipid Profile',
 'Check cholesterol levels.', 'processing'),

(3, 2, 2, 'Allergy Test',
 'Evaluate possible allergens.', 'ordered');

-- =====================================================
-- 13. LAB RESULTS
-- =====================================================

INSERT INTO lab_results
(id, lab_order_id, result_text, attachment_path, resulted_at)
VALUES
(1, 1,
 'White blood cells: 7,000 /uL. Hemoglobin: 14 g/dL. Consult your doctor for interpretation.',
 NULL,
 '2026-11-16 14:00:00');

-- =====================================================
-- 14. PATIENT DOCUMENTS
-- =====================================================

INSERT INTO patient_documents
(id, patient_id, uploaded_by, original_name, stored_name,
 mime_type, size_bytes)
VALUES
(1, 2, 4, 'previous_report.pdf', 'patient2_report.pdf',
 'application/pdf', 245000),

(2, 3, 6, 'blood_test.pdf', 'patient3_blood_test.pdf',
 'application/pdf', 180000);

-- =====================================================
-- 15. INVOICES
-- =====================================================

INSERT INTO invoices
(id, patient_id, appointment_id, invoice_number,
 amount, status, issued_at, due_at)
VALUES
(1, 2, 3, 'INV-2026-001', 40.00, 'paid',
 '2026-11-20 12:00:00', '2026-11-27 12:00:00'),

(2, 3, 4, 'INV-2026-002', 50.00, 'partially_paid',
 '2026-11-15 10:30:00', '2026-12-15 10:30:00'),

(3, 2, 1, 'INV-2026-003', 50.00, 'unpaid',
 '2026-11-28 09:00:00', '2026-12-28 09:00:00');

-- =====================================================
-- 16. PAYMENTS
-- =====================================================

INSERT INTO payments
(id, invoice_id, amount, method, reference, paid_at)
VALUES
(1, 1, 40.00, 'cash', 'CASH-001',
 '2026-11-20 12:15:00'),

(2, 2, 20.00, 'card', 'CARD-002',
 '2026-11-16 11:00:00');

-- =====================================================
-- 17. NOTIFICATIONS
-- =====================================================

INSERT INTO notifications
(id, user_id, title, message, is_read)
VALUES
(1, 4, 'Appointment Confirmed',
 'Your appointment with Dr. John Smith has been confirmed.',
 0),

(2, 4, 'Prescription Added',
 'A new prescription has been added to your medical account.',
 0),

(3, 4, 'Invoice Available',
 'Your invoice INV-2026-003 is now available.',
 0),

(4, 6, 'Lab Result Available',
 'Your Complete Blood Count result is available.',
 0),

(5, 6, 'Payment Received',
 'A payment of $20.00 has been received for invoice INV-2026-002.',
 1),

(6, 2, 'New Appointment',
 'You have an upcoming appointment scheduled.',
 0);

-- =====================================================
-- 18. AUDIT LOGS
-- =====================================================

INSERT INTO audit_logs
(id, user_id, action, entity_type, entity_id, ip_address)
VALUES
(1, 2, 'CREATE', 'doctor', 1, '127.0.0.1'),
(2, 2, 'CREATE', 'user', 2, '127.0.0.1'),
(3, 5, 'CREATE', 'appointment', 1, '127.0.0.1'),
(4, 2, 'CREATE', 'consultation', 1, '127.0.0.1'),
(5, 3, 'CREATE', 'prescription', 1, '127.0.0.1');


COMMIT;

