const { query } = require('../config/db');

const definitions = {
  users: ['full_name', 'email', 'phone', 'role', 'is_active'], departments: ['name', 'description'],
  doctors: ['user_id', 'department_id', 'specialization', 'license_number', 'bio', 'consultation_fee'],
  patients: ['user_id', 'date_of_birth', 'gender', 'blood_type', 'address', 'emergency_contact_name', 'emergency_contact_phone', 'allergies'],
  doctor_schedules: ['doctor_id', 'day_of_week', 'start_time', 'end_time', 'slot_minutes', 'is_available'],
  appointments: ['patient_id', 'doctor_id', 'appointment_at', 'duration_minutes', 'reason', 'status', 'created_by'],
  consultations: ['appointment_id', 'doctor_id', 'patient_id', 'chief_complaint', 'examination_notes', 'treatment_plan', 'follow_up_date'],
  medical_records: ['patient_id', 'doctor_id', 'record_type', 'title', 'details'], diagnoses: ['patient_id', 'doctor_id', 'consultation_id', 'code', 'description'],
  medications: ['name', 'strength', 'form', 'description', 'is_active'], prescriptions: ['patient_id', 'doctor_id', 'consultation_id', 'medication_id', 'dosage', 'frequency', 'duration', 'instructions'],
  lab_orders: ['patient_id', 'doctor_id', 'test_name', 'instructions', 'status'], lab_results: ['lab_order_id', 'result_text', 'attachment_path'],
  patient_documents: ['patient_id', 'uploaded_by', 'original_name', 'stored_name', 'mime_type', 'size_bytes'],
  invoices: ['patient_id', 'appointment_id', 'invoice_number', 'amount', 'status', 'due_at'], payments: ['invoice_id', 'amount', 'method', 'reference'],
  notifications: ['user_id', 'title', 'message', 'is_read'], audit_logs: ['user_id', 'action', 'entity_type', 'entity_id', 'ip_address']
};

function createResourceController(table) {
  const fields = definitions[table];
  if (!fields) throw new Error(`Unknown resource ${table}`);
  return {
    list: async (req, res) => { const [rows] = await query(`SELECT * FROM ${table} ORDER BY id DESC`); res.json(rows); },
    get: async (req, res) => { const [rows] = await query(`SELECT * FROM ${table} WHERE id = ?`, [req.params.id]); if (!rows[0]) return res.status(404).json({ message: 'Resource not found.' }); res.json(rows[0]); },
    create: async (req, res) => { const selected = fields.filter((f) => req.body[f] !== undefined); if (!selected.length) return res.status(400).json({ message: 'No supported fields were provided.' }); const [result] = await query(`INSERT INTO ${table} (${selected.join(', ')}) VALUES (${selected.map(() => '?').join(', ')})`, selected.map((f) => req.body[f])); const [rows] = await query(`SELECT * FROM ${table} WHERE id = ?`, [result.insertId]); res.status(201).json(rows[0]); },
    update: async (req, res) => { const selected = fields.filter((f) => req.body[f] !== undefined); if (!selected.length) return res.status(400).json({ message: 'No supported fields were provided.' }); const [result] = await query(`UPDATE ${table} SET ${selected.map((f) => `${f} = ?`).join(', ')} WHERE id = ?`, [...selected.map((f) => req.body[f]), req.params.id]); if (!result.affectedRows) return res.status(404).json({ message: 'Resource not found.' }); const [rows] = await query(`SELECT * FROM ${table} WHERE id = ?`, [req.params.id]); res.json(rows[0]); },
    remove: async (req, res) => { const [result] = await query(`DELETE FROM ${table} WHERE id = ?`, [req.params.id]); if (!result.affectedRows) return res.status(404).json({ message: 'Resource not found.' }); res.status(204).end(); }
  };
}

module.exports = { createResourceController };
