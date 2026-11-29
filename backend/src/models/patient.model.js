const db = require('../config/db');
const User = require('./user.model');
const { buildSet, paging, normalizeEmail } = require('./helpers');

const EDITABLE = [
  'first_name', 'last_name', 'date_of_birth', 'gender', 'phone',
  'email', 'address', 'blood_type', 'allergies',
];

// search matches name, phone or email; total_count is the number of matches before paging.
// LIKE ignores upper/lower case because of the database's default collation.
async function list({ search, limit, offset } = {}) {
  const [l, o] = paging({ limit, offset });
  const { rows } = await db.query(
    `SELECT *, COUNT(*) OVER () AS total_count
       FROM patient
      WHERE :search IS NULL
         OR CONCAT(first_name, ' ', last_name) LIKE CONCAT('%', :search, '%')
         OR phone LIKE CONCAT('%', :search, '%')
         OR email LIKE CONCAT('%', :search, '%')
      ORDER BY last_name, first_name
      LIMIT :limit OFFSET :offset`,
    { search: search || null, limit: l, offset: o }
  );
  return rows;
}

// client: pass a transaction client to read inside the same transaction
async function findById(patientId, client = db) {
  const { rows } = await client.query('SELECT * FROM patient WHERE patient_id = ?', [patientId]);
  return rows[0] || null;
}

async function findByUserId(userId) {
  const { rows } = await db.query('SELECT * FROM patient WHERE user_id = ?', [userId]);
  return rows[0] || null;
}

// Walk-in patient (no account) when userId is omitted
async function create(data, userId = null, client = db) {
  const fields = { ...data, email: normalizeEmail(data.email) };
  const values = EDITABLE.map((col) => fields[col] ?? null);
  const { insertId } = await client.query(
    `INSERT INTO patient (user_id, ${EDITABLE.join(', ')})
     VALUES (?, ${EDITABLE.map(() => '?').join(', ')})`,
    [userId, ...values]
  );
  return findById(insertId, client);
}

// POST /auth/register: account + patient profile, both or neither
async function registerWithAccount({ email, passwordHash, ...profile }) {
  return db.withTransaction(async (client) => {
    const user = await User.create({ email, passwordHash, role: 'patient' }, client);
    const patient = await create({ ...profile, email }, user.user_id, client);
    return { user, patient };
  });
}

async function update(patientId, fields) {
  const { clause, values } = buildSet({ ...fields, email: normalizeEmail(fields.email) }, EDITABLE);
  if (!clause) return findById(patientId);
  const { rowCount } = await db.query(
    `UPDATE patient SET ${clause} WHERE patient_id = ?`,
    [...values, patientId]
  );
  return rowCount ? findById(patientId) : null;
}

module.exports = { list, findById, findByUserId, create, registerWithAccount, update };
