const db = require('../config/db');
const { buildSet, ModelError } = require('./helpers');

const EDITABLE = ['visit_date', 'treatment_plan', 'notes'];

// GET /patients/{id}/records: newest first, with a one-line diagnosis summary
async function listByPatient(patientId) {
  const { rows } = await db.query(
    `SELECT r.record_id, r.visit_date, r.appointment_id, r.treatment_plan,
            r.doctor_id, CONCAT(d.first_name, ' ', d.last_name) AS doctor_name, d.specialization,
            (SELECT GROUP_CONCAT(dg.description ORDER BY dg.diagnosis_id SEPARATOR '; ')
               FROM diagnosis dg WHERE dg.record_id = r.record_id) AS diagnoses_summary
       FROM medical_record r
       JOIN doctor d ON d.doctor_id = r.doctor_id
      WHERE r.patient_id = ?
      ORDER BY r.visit_date DESC, r.record_id DESC`,
    [patientId]
  );
  return rows;
}

// GET /records/{id}: full record with diagnoses, prescriptions (+ items) and lab tests.
// patient_id / doctor_id are included so controllers can check ownership.
async function findById(recordId) {
  const { rows } = await db.query(
    `SELECT r.*,
            CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
            CONCAT(d.first_name, ' ', d.last_name) AS doctor_name
       FROM medical_record r
       JOIN patient p ON p.patient_id = r.patient_id
       JOIN doctor  d ON d.doctor_id  = r.doctor_id
      WHERE r.record_id = ?`,
    [recordId]
  );
  const record = rows[0];
  if (!record) return null;

  const [diagnoses, prescriptions, items, labTests] = await Promise.all([
    db.query('SELECT * FROM diagnosis WHERE record_id = ? ORDER BY diagnosis_id', [recordId]),
    db.query('SELECT * FROM prescription WHERE record_id = ? ORDER BY prescription_id', [recordId]),
    db.query(
      `SELECT pi.* FROM prescription_item pi
         JOIN prescription pr ON pr.prescription_id = pi.prescription_id
        WHERE pr.record_id = ? ORDER BY pi.item_id`,
      [recordId]
    ),
    db.query('SELECT * FROM lab_test WHERE record_id = ? ORDER BY lab_test_id', [recordId]),
  ]);

  record.diagnoses = diagnoses.rows;
  record.prescriptions = prescriptions.rows.map((pr) => ({
    ...pr,
    items: items.rows.filter((item) => item.prescription_id === pr.prescription_id),
  }));
  record.lab_tests = labTests.rows;
  return record;
}

// POST /patients/{id}/records. visit_date defaults to today.
// If appointment_id is given it must belong to this patient and doctor,
// and that appointment is marked completed in the same transaction.
async function create({ patient_id, doctor_id, appointment_id, visit_date, treatment_plan, notes }) {
  const recordId = await db.withTransaction(async (client) => {
    if (appointment_id) {
      const { rows } = await client.query(
        `SELECT appointment_id FROM appointment
          WHERE appointment_id = ? AND patient_id = ? AND doctor_id = ? AND status <> 'cancelled'
          FOR UPDATE`,
        [appointment_id, patient_id, doctor_id]
      );
      if (!rows[0]) throw new ModelError('Appointment not found for this patient and doctor, or it was cancelled');
      await client.query("UPDATE appointment SET status = 'completed' WHERE appointment_id = ?", [appointment_id]);
    }
    const { insertId } = await client.query(
      `INSERT INTO medical_record (patient_id, doctor_id, appointment_id, visit_date, treatment_plan, notes)
       VALUES (?, ?, ?, COALESCE(?, CURRENT_DATE), ?, ?)`,
      [patient_id, doctor_id, appointment_id || null, visit_date || null, treatment_plan ?? null, notes ?? null]
    );
    return insertId;
  });
  return findById(recordId);
}

async function update(recordId, fields) {
  const { clause, values } = buildSet(fields, EDITABLE);
  if (!clause) return findById(recordId);
  const { rowCount } = await db.query(
    `UPDATE medical_record SET ${clause} WHERE record_id = ?`,
    [...values, recordId]
  );
  return rowCount ? findById(recordId) : null;
}

// POST /records/{id}/diagnoses
async function addDiagnosis(recordId, { icd_code, description }) {
  const { insertId } = await db.query(
    'INSERT INTO diagnosis (record_id, icd_code, description) VALUES (?, ?, ?)',
    [recordId, icd_code ?? null, description]
  );
  const { rows } = await db.query('SELECT * FROM diagnosis WHERE diagnosis_id = ?', [insertId]);
  return rows[0];
}

module.exports = { listByPatient, findById, create, update, addDiagnosis };
