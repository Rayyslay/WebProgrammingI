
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

