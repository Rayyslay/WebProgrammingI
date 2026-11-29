const db = require('../config/db');
const User = require('./user.model');
const { paging, buildSet, ModelError } = require('./helpers');

const PROFILE_COLS = [
  'clinic_id', 'first_name', 'last_name', 'specialization',
  'phone', 'license_number', 'bio',
];

const SELECT_DOCTOR = `
  SELECT d.doctor_id, d.user_id, d.clinic_id, c.name AS clinic_name,
         d.first_name, d.last_name, d.specialization, d.phone,
         d.license_number, d.bio, d.created_at
    FROM doctor d
    JOIN clinic c ON c.clinic_id = d.clinic_id`;

// search matches name or specialization; specialization / clinicId filter exactly
async function list({ search, specialization, clinicId, limit, offset } = {}) {
  const [l, o] = paging({ limit, offset });
  const { rows } = await db.query(
    `${SELECT_DOCTOR}
      WHERE (:search IS NULL
             OR CONCAT(d.first_name, ' ', d.last_name) LIKE CONCAT('%', :search, '%')
             OR d.specialization LIKE CONCAT('%', :search, '%'))
        AND (:specialization IS NULL OR d.specialization = :specialization)
        AND (:clinicId IS NULL OR d.clinic_id = :clinicId)
      ORDER BY d.last_name, d.first_name
      LIMIT :limit OFFSET :offset`,
    {
      search: search || null,
      specialization: specialization || null,
      clinicId: clinicId ? Number(clinicId) : null,
      limit: l,
      offset: o,
    }
  );
  return rows;
}

// client: pass a transaction client to read inside the same transaction
async function findById(doctorId, client = db) {
  const { rows } = await client.query(`${SELECT_DOCTOR} WHERE d.doctor_id = ?`, [doctorId]);
  return rows[0] || null;
}

async function findByUserId(userId) {
  const { rows } = await db.query(`${SELECT_DOCTOR} WHERE d.user_id = ?`, [userId]);
  return rows[0] || null;
}

// POST /doctors (admin): login account + doctor profile, both or neither
async function createWithAccount({ email, passwordHash, ...profile }) {
  return db.withTransaction(async (client) => {
    const user = await User.create({ email, passwordHash, role: 'doctor' }, client);
    const { insertId } = await client.query(
      `INSERT INTO doctor (user_id, ${PROFILE_COLS.join(', ')})
       VALUES (?, ${PROFILE_COLS.map(() => '?').join(', ')})`,
      [user.user_id, ...PROFILE_COLS.map((col) => profile[col] ?? null)]
    );
    const { rows } = await client.query('SELECT * FROM doctor WHERE doctor_id = ?', [insertId]);
    return { user, doctor: rows[0] };
  });
}

// start_time / end_time come back as 'HH:MM:SS' strings
async function getSchedule(doctorId) {
  const { rows } = await db.query(
    `SELECT schedule_id, day_of_week, start_time, end_time, slot_minutes
       FROM doctor_schedule WHERE doctor_id = ?
      ORDER BY day_of_week, start_time`,
    [doctorId]
  );
  return rows;
}

// PUT /doctors/{id}/schedule: replaces the whole week.
// slots: [{ day_of_week, start_time, end_time, slot_minutes? }]
async function replaceSchedule(doctorId, slots) {
  await db.withTransaction(async (client) => {
    await client.query('DELETE FROM doctor_schedule WHERE doctor_id = ?', [doctorId]);
    for (const s of slots) {
      await client.query(
        `INSERT INTO doctor_schedule (doctor_id, day_of_week, start_time, end_time, slot_minutes)
         VALUES (?, ?, ?, ?, COALESCE(?, 30))`,
        [doctorId, s.day_of_week, s.start_time, s.end_time, s.slot_minutes ?? null]
      );
    }
  });
  return getSchedule(doctorId);
}

// 'HH:MM[:SS]' -> minutes since midnight, and back to 'HH:MM'
const toMinutes = (time) => {
  const [h, m] = String(time).split(':').map(Number);
  return h * 60 + m;
};
const toHHMM = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

// 'YYYY-MM-DD' -> local Date at midnight; rejects dates that do not exist (e.g. 2026-02-31)
function parseDate(date) {
  const [y, m, d] = String(date).split('-').map(Number);
  const day = new Date(y, m - 1, d);
  if (day.getFullYear() !== y || day.getMonth() !== m - 1 || day.getDate() !== d) {
    throw new ModelError('Invalid date');
  }
  return day;
}

// Free slots on one date ('YYYY-MM-DD'): working hours minus non-cancelled appointments.
// Past slots are left out. Returns [{ time: 'HH:MM' }]
async function getAvailability(doctorId, date) {
  const day = parseDate(date);
  const { rows: hours } = await db.query(
    `SELECT start_time, end_time, slot_minutes
       FROM doctor_schedule
      WHERE doctor_id = ? AND day_of_week = ?
      ORDER BY start_time`,
    [doctorId, day.getDay()]
  );
  if (hours.length === 0) return [];

  const { rows: booked } = await db.query(
    `SELECT TIME_FORMAT(appointment_time, '%H:%i') AS time
       FROM appointment
      WHERE doctor_id = ? AND appointment_date = ? AND status <> 'cancelled'`,
    [doctorId, date]
  );
  const taken = new Set(booked.map((b) => b.time));
  const now = new Date();

  const slots = [];
  for (const h of hours) {
    const end = toMinutes(h.end_time);
    for (let t = toMinutes(h.start_time); t + h.slot_minutes <= end; t += h.slot_minutes) {
      const startsAt = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, t);
      const time = toHHMM(t);
      if (startsAt > now && !taken.has(time)) slots.push({ time });
    }
  }
  return slots;
}

// True if the doctor works at that time and nobody has booked it
async function isSlotAvailable(doctorId, date, time) {
  const slots = await getAvailability(doctorId, date);
  const hhmm = String(time).slice(0, 5);
  return slots.some((s) => s.time === hhmm);
}

// PATCH /users/me for a doctor: only contact / profile text, not licence or clinic
const SELF_EDITABLE = ['phone', 'specialization', 'bio'];
async function update(doctorId, fields) {
  const { clause, values } = buildSet(fields, SELF_EDITABLE);
  if (!clause) return findById(doctorId);
  const { rowCount } = await db.query(`UPDATE doctor SET ${clause} WHERE doctor_id = ?`, [...values, doctorId]);
  return rowCount ? findById(doctorId) : null;
}

module.exports = {
  list, findById, findByUserId, createWithAccount, update,
  getSchedule, replaceSchedule, getAvailability, isSlotAvailable,
};
