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


INSERT INTO users
(id, full_name, email, password_hash, phone, role, is_active)
VALUES
(2, 'Dr. John Smith', 'john.smith@clinic.com', '$2b$10$7enHx888lkQKCVBiYP6bE.oz.xl0Vl8x1vfgME38SSxV6q6Pou0aG', '701111112', 'doctor', 1),
(3, 'Dr. Sarah Johnson', 'sarah.johnson@clinic.com', '$2b$10$Mt4AfohsHbnA6U6HLzGJpewicN5FhkCdUnRa.OD8r3ZPZupOZb4Hy', '701111113', 'doctor', 1),
(4, 'Mary Williams', 'mary.williams@clinic.com', '$2b$10$N4x656us3X8PXUmC619P1OnRyGeYKsv7osfUk4ISYYTfQem8VMt5i', '701111114', 'patient', 1),
(5, 'Receptionist Emily', 'emily@clinic.com', '$2b$10$JUuxUGNCC5wmPaVP4umx5eKqzeo.P9QyVwOEa4v2rx18seVntcVB.', '701111115', 'receptionist', 1),
(6, 'Michael Brown', 'michael.brown@clinic.com', '$2b$10$PUBVcDQyAasTt.iGTq/RZenRrVHRbUH45gJNtPtiR4c6N1BbYeapK', '701111116', 'patient', 1);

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

