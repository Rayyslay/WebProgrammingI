const db = require('../config/db');
const { ModelError } = require('./helpers');

const ITEM_COLS = ['medication_name', 'dosage', 'frequency', 'duration', 'instructions'];

async function listItems(prescriptionId) {
  const { rows } = await db.query(
    'SELECT * FROM prescription_item WHERE prescription_id = ? ORDER BY item_id',
    [prescriptionId]
  );
  return rows;
}

// patient_id / doctor_id come from the medical record, for ownership checks
async function findById(prescriptionId) {
  const { rows } = await db.query(
    `SELECT pr.*, r.patient_id, r.doctor_id
       FROM prescription pr
       JOIN medical_record r ON r.record_id = pr.record_id
      WHERE pr.prescription_id = ?`,
    [prescriptionId]
  );
  if (!rows[0]) return null;
  return { ...rows[0], items: await listItems(prescriptionId) };
}

// POST /records/{id}/prescriptions. items: [{ medication_name, dosage, frequency, duration, instructions }]
// A prescription must have at least one item (ER rule 1..*)
async function createWithItems(recordId, { refills_allowed, notes, items }) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ModelError('A prescription needs at least one item');
  }
  const prescriptionId = await db.withTransaction(async (client) => {
    const { insertId } = await client.query(
      'INSERT INTO prescription (record_id, refills_allowed, notes) VALUES (?, COALESCE(?, 0), ?)',
      [recordId, refills_allowed ?? null, notes ?? null]
    );
    for (const item of items) {
      await client.query(
        `INSERT INTO prescription_item (prescription_id, ${ITEM_COLS.join(', ')})
         VALUES (?, ?, ?, ?, ?, ?)`,
        [insertId, ...ITEM_COLS.map((col) => item[col] ?? null)]
      );
    }
    return insertId;
  });
  return findById(prescriptionId);
}

// POST /prescriptions/{id}/refill-request (patient).
// Returns null if no refills are left or a request is already pending.
async function requestRefill(prescriptionId) {
  const { rowCount } = await db.query(
    `UPDATE prescription SET status = 'refill_requested'
      WHERE prescription_id = ?
        AND refills_allowed > 0
        AND status IN ('active', 'refill_approved', 'refill_denied')`,
    [prescriptionId]
  );
  return rowCount ? findById(prescriptionId) : null;
}

// PATCH /prescriptions/{id} (doctor): approve uses up one refill.
// Returns null if there is no pending refill request.
async function reviewRefill(prescriptionId, approve, notes) {
  const { rowCount } = await db.query(
    `UPDATE prescription
        SET status = IF(:approve, 'refill_approved', 'refill_denied'),
            refills_allowed = refills_allowed - IF(:approve, 1, 0),
            notes = COALESCE(:notes, notes)
      WHERE prescription_id = :id AND status = 'refill_requested'`,
    { id: prescriptionId, approve: Boolean(approve), notes: notes ?? null }
  );
  return rowCount ? findById(prescriptionId) : null;
}

module.exports = { findById, listItems, createWithItems, requestRefill, reviewRefill };
