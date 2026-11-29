const bcrypt = require('bcryptjs');
const { Doctor } = require('../models');
const { required } = require('../utils/access');
const { checkPassword, ROUNDS } = require('./auth.controller');
const httpError = require('../utils/httpError');

const TIME = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

async function load(id) {
  const doctor = await Doctor.findById(id);
  if (!doctor) throw httpError(404, 'Doctor not found');
  return doctor;
}

// GET /doctors?search=&specialization=&clinic_id= (public)
async function list(req, res) {
  const { search, specialization, clinic_id: clinicId, limit, offset } = req.query;
  res.json(await Doctor.list({ search, specialization, clinicId, limit, offset }));
}

// POST /doctors (admin): login account + doctor profile
async function create(req, res) {
  const { email, password, ...profile } = req.body;
  required(req.body, ['email', 'password', 'clinic_id', 'first_name', 'last_name', 'license_number']);
  checkPassword(password);
  const passwordHash = await bcrypt.hash(password, ROUNDS);
  const { doctor } = await Doctor.createWithAccount({ email, passwordHash, ...profile });
  res.status(201).json(await Doctor.findById(doctor.doctor_id));
}

// GET /doctors/{id} (public): details + weekly schedule
async function get(req, res) {
  const doctor = await load(req.params.id);
  res.json({ ...doctor, schedule: await Doctor.getSchedule(doctor.doctor_id) });
}

// GET /doctors/{id}/availability?date=YYYY-MM-DD (public): free slots that day
async function availability(req, res) {
  const { date } = req.query;
  if (!DATE.test(date || '')) throw httpError(400, 'Query parameter date=YYYY-MM-DD is required');
  const doctor = await load(req.params.id);
  const slots = await Doctor.getAvailability(doctor.doctor_id, date);
  res.json({ doctor_id: doctor.doctor_id, date, slots });
}

// PUT /doctors/{id}/schedule (own doctor, admin): replaces the whole week.
// Body: { slots: [{ day_of_week, start_time, end_time, slot_minutes? }] }
async function setSchedule(req, res) {
  const doctor = await load(req.params.id);
  if (req.user.role !== 'admin' && req.user.doctor_id !== doctor.doctor_id) {
    throw httpError(403, 'You can only change your own schedule');
  }
  const slots = Array.isArray(req.body) ? req.body : req.body.slots;
  if (!Array.isArray(slots)) {
    throw httpError(400, 'Send { slots: [{ day_of_week, start_time, end_time, slot_minutes }] }');
  }
  for (const s of slots) {
    const day = Number(s.day_of_week);
    if (!Number.isInteger(day) || day < 0 || day > 6) {
      throw httpError(400, 'day_of_week must be 0 (Sunday) to 6 (Saturday)');
    }
    if (!TIME.test(s.start_time || '') || !TIME.test(s.end_time || '')) {
      throw httpError(400, 'start_time and end_time must be HH:MM');
    }
  }
  res.json(await Doctor.replaceSchedule(doctor.doctor_id, slots));
}

module.exports = { list, create, get, availability, setSchedule };
