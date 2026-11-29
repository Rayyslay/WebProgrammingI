const db = require('../config/db');
const { buildSet, normalizeEmail } = require('./helpers');

// Never return password_hash except to the login check
const SAFE_COLS = 'user_id, email, role, created_at, last_login';

// Which table holds each role's personal details (admins have none)
const PROFILE_TABLE = { patient: 'patient', doctor: 'doctor', staff: 'staff' };

// Login only: includes password_hash for bcrypt.compare
async function findByEmailWithPassword(email) {
  const { rows } = await db.query('SELECT * FROM users WHERE email = ?', [normalizeEmail(email)]);
  return rows[0] || null;
}

// client: pass a transaction client to read inside the same transaction
async function findById(userId, client = db) {
  const { rows } = await client.query(`SELECT ${SAFE_COLS} FROM users WHERE user_id = ?`, [userId]);
  return rows[0] || null;
}

// client: pass a transaction client when creating the account together with a profile
async function create({ email, passwordHash, role }, client = db) {
  const { insertId } = await client.query(
    'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
    [normalizeEmail(email), passwordHash, role]
  );
  return findById(insertId, client);
}

async function updateLastLogin(userId) {
  await db.query('UPDATE users SET last_login = NOW() WHERE user_id = ?', [userId]);
}

// fields: { email?, passwordHash? }
async function update(userId, fields) {
  const { clause, values } = buildSet(
    { email: normalizeEmail(fields.email), password_hash: fields.passwordHash },
    ['email', 'password_hash']
  );
  if (!clause) return findById(userId);
  const { rowCount } = await db.query(`UPDATE users SET ${clause} WHERE user_id = ?`, [...values, userId]);
  return rowCount ? findById(userId) : null;
}

// Account plus its patient / doctor / staff profile (profile is null for admin)
async function getProfile(userId) {
  const user = await findById(userId);
  if (!user) return null;
  const table = PROFILE_TABLE[user.role];
  let profile = null;
  if (table) {
    const { rows } = await db.query(`SELECT * FROM ${table} WHERE user_id = ?`, [userId]);
    profile = rows[0] || null;
  }
  return { ...user, profile };
}

module.exports = { findByEmailWithPassword, findById, create, updateLastLogin, update, getProfile };
