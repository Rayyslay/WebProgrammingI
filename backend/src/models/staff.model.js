const db = require('../config/db');
const User = require('./user.model');
const { buildSet } = require('./helpers');

const EDITABLE = ['clinic_id', 'first_name', 'last_name', 'position', 'phone'];

// client: pass a transaction client to read inside the same transaction
async function findById(staffId, client = db) {
  const { rows } = await client.query('SELECT * FROM staff WHERE staff_id = ?', [staffId]);
  return rows[0] || null;
}

async function findByUserId(userId) {
  const { rows } = await db.query('SELECT * FROM staff WHERE user_id = ?', [userId]);
  return rows[0] || null;
}

// POST /staff (admin): login account + staff profile, both or neither
async function createWithAccount({ email, passwordHash, ...profile }) {
  return db.withTransaction(async (client) => {
    const user = await User.create({ email, passwordHash, role: 'staff' }, client);
    const { insertId } = await client.query(
      `INSERT INTO staff (user_id, ${EDITABLE.join(', ')})
       VALUES (?, ${EDITABLE.map(() => '?').join(', ')})`,
      [user.user_id, ...EDITABLE.map((col) => profile[col] ?? null)]
    );
    return { user, staff: await findById(insertId, client) };
  });
}

async function update(staffId, fields) {
  const { clause, values } = buildSet(fields, EDITABLE);
  if (!clause) return findById(staffId);
  const { rowCount } = await db.query(`UPDATE staff SET ${clause} WHERE staff_id = ?`, [...values, staffId]);
  return rowCount ? findById(staffId) : null;
}

module.exports = { findById, findByUserId, createWithAccount, update };
