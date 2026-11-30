const db = require('../config/db');
const { buildSet, paging } = require('./helpers');

const EDITABLE = ['appointment_date', 'appointment_time', 'status', 'reason', 'notes'];

// Columns listed by name so the internal slot_active column (double-booking rule) is never returned
const SELECT_APPOINTMENT = `
  SELECT a.appointment_id, a.patient_id, a.doctor_id, a.appointment_date, a.appointment_time,
         a.status, a.reason, a.notes, a.created_at,
         CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
         CONCAT(d.first_name, ' ', d.last_name) AS doctor_name,
         d.specialization
    FROM appointment a
    JOIN patient p ON p.patient_id = a.patient_id
    JOIN doctor  d ON d.doctor_id  = a.doctor_id`;

// "List appointments by role": pass patientId for a patient, doctorId for a doctor,
// neither for staff/admin. from / to are 'YYYY-MM-DD' (inclusive).
async function list({ patientId, doctorId, status, from, to, limit, offset } = {}) {
  const [l, o] = paging({ limit, offset });
  const { rows } = await db.query(
    `${SELECT_APPOINTMENT}
      WHERE (:patientId IS NULL OR a.patient_id = :patientId)
        AND (:doctorId  IS NULL OR a.doctor_id = :doctorId)
        AND (:status    IS NULL OR a.status = :status)
        AND (:fromDate  IS NULL OR a.appointment_date >= :fromDate)
        AND (:toDate    IS NULL OR a.appointment_date <= :toDate)
      ORDER BY a.appointment_date, a.appointment_time
      LIMIT :limit OFFSET :offset`,
    {
      patientId: patientId || null,
      doctorId: doctorId || null,
      status: status || null,
      fromDate: from || null,
      toDate: to || null,
      limit: l,
      offset: o,
    }
  );
  return rows;
}

async function findById(appointmentId) {
  const { rows } = await db.query(`${SELECT_APPOINTMENT} WHERE a.appointment_id = ?`, [appointmentId]);
  return rows[0] || null;
}

// Throws err.code 'ER_DUP_ENTRY' (DB_ERRORS.UNIQUE) if the slot is already taken.
// Check Doctor.isSlotAvailable() first to also enforce working hours.
async function create({ patient_id, doctor_id, appointment_date, appointment_time, status, reason, notes }) {
  const { insertId } = await db.query(
    `INSERT INTO appointment (patient_id, doctor_id, appointment_date, appointment_time, status, reason, notes)
     VALUES (?, ?, ?, ?, COALESCE(?, 'requested'), ?, ?)`,
    [patient_id, doctor_id, appointment_date, appointment_time, status || null, reason ?? null, notes ?? null]
  );
  return findById(insertId);
}

// Reschedule (date/time) or change status. Same 'ER_DUP_ENTRY' rule as create
async function update(appointmentId, fields) {
  const { clause, values } = buildSet(fields, EDITABLE);
  if (!clause) return findById(appointmentId);
  const { rowCount } = await db.query(
    `UPDATE appointment SET ${clause} WHERE appointment_id = ?`,
    [...values, appointmentId]
  );
  return rowCount ? findById(appointmentId) : null;
}

// DELETE /appointments/{id}: soft cancel. Returns null if missing, completed or already cancelled
async function cancel(appointmentId) {
  const { rowCount } = await db.query(
    `UPDATE appointment SET status = 'cancelled'
      WHERE appointment_id = ? AND status NOT IN ('cancelled', 'completed')`,
    [appointmentId]
  );
  return rowCount ? findById(appointmentId) : null;
}

module.exports = { list, findById, create, update, cancel };
