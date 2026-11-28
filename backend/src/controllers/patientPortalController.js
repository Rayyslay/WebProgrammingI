import pool from "../config/db.js";
import asyncHandler from "../utils/asyncHandler.js";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const uploadsDir = path.resolve("uploads");

const getPatientId = async (userId) => {
    const [rows] = await pool.execute(
        "SELECT id FROM patients WHERE user_id = ? LIMIT 1",
        [userId]
    );
    return rows[0]?.id;
};

const requirePatient = async (req, res) => {
    const patientId = await getPatientId(req.user.id);
    if (!patientId) {
        res.status(404).json({ success: false, message: "Patient profile not found." });
        return null;
    }
    return patientId;
};

export const dashboard = asyncHandler(async (req, res) => {
    const patientId = await requirePatient(req, res);
    if (!patientId) return;

    const [upcoming] = await pool.execute(
        `SELECT a.*, d.specialization, u.full_name AS doctor_name
         FROM appointments a
         JOIN doctors d ON d.id = a.doctor_id
         JOIN users u ON u.id = d.user_id
         WHERE a.patient_id = ? AND a.appointment_at >= NOW()
         ORDER BY a.appointment_at ASC LIMIT 1`,
        [patientId]
    );
    const [[appointmentCount]] = await pool.execute(
        "SELECT COUNT(*) AS total FROM appointments WHERE patient_id = ?", [patientId]
    );
    const [[notificationCount]] = await pool.execute(
        `SELECT COUNT(*) AS total FROM notifications WHERE user_id = ? AND is_read = 0`, [req.user.id]
    );
    const [activity] = await pool.execute(
        `SELECT id, record_type AS type, title, recorded_at AS created_at
         FROM medical_records WHERE patient_id = ? ORDER BY recorded_at DESC LIMIT 5`, [patientId]
    );

    res.json({ success: true, data: {
        upcomingAppointment: upcoming[0] || null,
        totalAppointments: appointmentCount.total,
        unreadNotifications: notificationCount.total,
        recentActivity: activity
    }});
});

export const appointments = asyncHandler(async (req, res) => {
    const patientId = await requirePatient(req, res);
    if (!patientId) return;
    const [rows] = await pool.execute(
        `SELECT a.*, d.specialization, u.full_name AS doctor_name
         FROM appointments a
         JOIN doctors d ON d.id = a.doctor_id
         JOIN users u ON u.id = d.user_id
         WHERE a.patient_id = ? ORDER BY a.appointment_at DESC`, [patientId]
    );
    res.json({ success: true, data: rows });
});

export const bookAppointment = asyncHandler(async (req, res) => {
    const patientId = await requirePatient(req, res);
    if (!patientId) return;
    const { doctor_id, appointment_at, duration_minutes = 30, reason } = req.body;
    if (!doctor_id || !appointment_at) {
        return res.status(400).json({ success: false, message: "Doctor and appointment time are required." });
    }
    const [conflict] = await pool.execute(
        `SELECT id FROM appointments
         WHERE doctor_id = ? AND appointment_at = ? AND status IN ('pending','confirmed') LIMIT 1`,
        [doctor_id, appointment_at]
    );
    if (conflict.length) {
        return res.status(409).json({ success: false, message: "That appointment time is no longer available." });
    }
    const [result] = await pool.execute(
        `INSERT INTO appointments (patient_id, doctor_id, appointment_at, duration_minutes, reason, status, created_by)
         VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
        [patientId, doctor_id, appointment_at, duration_minutes, reason || null, req.user.id]
    );
    res.status(201).json({ success: true, data: { id: result.insertId }, message: "Appointment request submitted." });
});

export const cancelAppointment = asyncHandler(async (req, res) => {
    const patientId = await requirePatient(req, res);
    if (!patientId) return;
    const [result] = await pool.execute(
        `UPDATE appointments SET status = 'cancelled'
         WHERE id = ? AND patient_id = ? AND status IN ('pending','confirmed')`,
        [req.params.id, patientId]
    );
    if (!result.affectedRows) {
        return res.status(400).json({ success: false, message: "This appointment cannot be cancelled." });
    }
    res.json({ success: true, message: "Appointment cancelled." });
});

export const medicalRecords = asyncHandler(async (req, res) => {
    const patientId = await requirePatient(req, res);
    if (!patientId) return;
    const [rows] = await pool.execute(
        `SELECT m.*, u.full_name AS doctor_name FROM medical_records m
         LEFT JOIN doctors d ON d.id = m.doctor_id LEFT JOIN users u ON u.id = d.user_id
         WHERE m.patient_id = ? ORDER BY m.recorded_at DESC`, [patientId]
    );
    res.json({ success: true, data: rows });
});

export const prescriptions = asyncHandler(async (req, res) => {
    const patientId = await requirePatient(req, res);
    if (!patientId) return;
    const [rows] = await pool.execute(
        `SELECT p.*, m.name AS medication_name, m.strength, m.form
         FROM prescriptions p JOIN medications m ON m.id = p.medication_id
         WHERE p.patient_id = ? ORDER BY p.prescribed_at DESC`, [patientId]
    );
    res.json({ success: true, data: rows });
});

export const labResults = asyncHandler(async (req, res) => {
    const patientId = await requirePatient(req, res);
    if (!patientId) return;
    const [rows] = await pool.execute(
        `SELECT o.*, r.result_text, r.attachment_path, r.resulted_at
         FROM lab_orders o LEFT JOIN lab_results r ON r.lab_order_id = o.id
         WHERE o.patient_id = ? ORDER BY o.ordered_at DESC`, [patientId]
    );
    res.json({ success: true, data: rows });
});

export const documents = asyncHandler(async (req, res) => {
    const patientId = await requirePatient(req, res);
    if (!patientId) return;
    const [rows] = await pool.execute(
        `SELECT id, original_name, mime_type, size_bytes, created_at, stored_name
         FROM patient_documents WHERE patient_id = ? ORDER BY created_at DESC`, [patientId]
    );
    res.json({ success: true, data: rows.map(row => ({ ...row, download_url: `/api/patient/documents/${row.id}/download` })) });
});

export const uploadDocument = asyncHandler(async (req, res) => {
    const patientId = await requirePatient(req, res);
    if (!patientId) return;
    const { original_name, mime_type, size_bytes, content } = req.body;
    if (!original_name || !content) {
        return res.status(400).json({ success: false, message: "A document file is required." });
    }
    const storedName = `${crypto.randomUUID()}-${path.basename(original_name).replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, storedName), Buffer.from(content.split(",").pop(), "base64"));
    await pool.execute(
        `INSERT INTO patient_documents (patient_id, uploaded_by, original_name, stored_name, mime_type, size_bytes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [patientId, req.user.id, original_name, storedName, mime_type || "application/octet-stream", size_bytes || 0]
    );
    res.status(201).json({ success: true, message: "Document uploaded successfully." });
});

export const downloadDocument = asyncHandler(async (req, res) => {
    const patientId = await requirePatient(req, res);
    if (!patientId) return;
    const [rows] = await pool.execute(
        "SELECT original_name, stored_name FROM patient_documents WHERE id = ? AND patient_id = ? LIMIT 1",
        [req.params.id, patientId]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: "Document not found." });
    res.download(path.join(uploadsDir, rows[0].stored_name), rows[0].original_name);
});

export const billing = asyncHandler(async (req, res) => {
    const patientId = await requirePatient(req, res);
    if (!patientId) return;
    const [rows] = await pool.execute(
        `SELECT i.*, COALESCE(SUM(p.amount), 0) AS paid_amount
         FROM invoices i LEFT JOIN payments p ON p.invoice_id = i.id
         WHERE i.patient_id = ? GROUP BY i.id ORDER BY i.issued_at DESC`, [patientId]
    );
    res.json({ success: true, data: rows });
});

export const notifications = asyncHandler(async (req, res) => {
    const [rows] = await pool.execute(
        `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`, [req.user.id]
    );
    res.json({ success: true, data: rows });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
    await pool.execute(
        "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]
    );
    res.json({ success: true });
});

export const catalog = asyncHandler(async (req, res) => {
    const [departments] = await pool.execute("SELECT id, name FROM departments ORDER BY name");
    const [doctors] = await pool.execute(
        `SELECT d.id, d.department_id, d.specialization, u.full_name AS name
         FROM doctors d JOIN users u ON u.id = d.user_id ORDER BY u.full_name`
    );
    res.json({ success: true, data: { departments, doctors } });
});

export const profile = asyncHandler(async (req, res) => {
    const [rows] = await pool.execute(
        `SELECT u.id, u.full_name, u.email, u.phone, p.date_of_birth, p.gender,
                p.blood_type, p.address, p.emergency_contact_name, p.emergency_contact_phone, p.allergies
         FROM users u LEFT JOIN patients p ON p.user_id = u.id WHERE u.id = ? LIMIT 1`, [req.user.id]
    );
    res.json({ success: true, data: rows[0] });
});

export const updateProfile = asyncHandler(async (req, res) => {
    const { full_name, phone, date_of_birth, gender, blood_type, address,
        emergency_contact_name, emergency_contact_phone, allergies } = req.body;
    const patientId = await requirePatient(req, res);
    if (!patientId) return;
    await pool.execute("UPDATE users SET full_name = ?, phone = ? WHERE id = ?", [full_name, phone || null, req.user.id]);
    await pool.execute(
        `UPDATE patients SET date_of_birth = ?, gender = ?, blood_type = ?, address = ?,
         emergency_contact_name = ?, emergency_contact_phone = ?, allergies = ? WHERE id = ?`,
        [date_of_birth || null, gender || null, blood_type || null, address || null,
            emergency_contact_name || null, emergency_contact_phone || null, allergies || null, patientId]
    );
    res.json({ success: true, message: "Profile updated successfully." });
});
