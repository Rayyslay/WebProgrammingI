const { Appointment, Doctor } = require('../models');
const { required } = require('../utils/access');
const httpError = require('../utils/httpError');
const { isId } = require('../middleware/validateId');

const PATIENT_EDITABLE = ['appointment_date', 'appointment_time', 'reason'];
const DOCTOR_EDITABLE = ['appointment_date', 'appointment_time', 'status', 'notes'];
const STAFF_EDITABLE = ['appointment_date', 'appointment_time', 'status', 'reason', 'notes'];

const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));

function isParticipant(user, appt) {
  return (
    (user.role === 'patient' && appt.patient_id === user.patient_id) ||
    (user.role === 'doctor' && appt.doctor_id === user.doctor_id)
  );
}

async function load(req) {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) throw httpError(404, 'Appointment not found');
  const { role } = req.user;
  if (!(role === 'staff' || role === 'admin' || isParticipant(req.user, appt))) {
    throw httpError(403, 'You do not have access to this appointment');
  }
  return appt;
}

async function assertSlotFree(doctorId, date, time) {
  if (!(await Doctor.isSlotAvailable(doctorId, date, time))) {
    throw httpError(409, 'That time is outside the doctor\'s working hours, in the past, or already booked');
  }
}

// GET /appointments?status=&from=&to= (signed-in): patients see theirs, doctors theirs, staff all
async function list(req, res) {
  const { status, from, to, limit, offset } = req.query;
  const filters = { status, from, to, limit, offset };
  if (req.user.role === 'patient') filters.patientId = req.user.patient_id;
  else if (req.user.role === 'doctor') filters.doctorId = req.user.doctor_id;
  else {
    filters.patientId = req.query.patient_id;
    filters.doctorId = req.query.doctor_id;
  }
  res.json(await Appointment.list(filters));
}

// POST /appointments (patient, staff): patients request, staff schedule directly
async function create(req, res) {
  const body = { ...req.body };
  if (req.user.role === 'patient') {
    body.patient_id = req.user.patient_id;
    body.status = 'requested';
  } else {
    body.status = body.status === 'requested' ? 'requested' : 'scheduled';
  }
  required(body, ['patient_id', 'doctor_id', 'appointment_date', 'appointment_time']);
  if (!isId(body.patient_id) || !isId(body.doctor_id)) {
    throw httpError(400, 'patient_id and doctor_id must be positive whole numbers');
  }
  await assertSlotFree(body.doctor_id, body.appointment_date, body.appointment_time);
  res.status(201).json(await Appointment.create(body));
}

// GET /appointments/{id} (its patient/doctor, staff)
async function get(req, res) {
  res.json(await load(req));
}

// PATCH /appointments/{id} (its patient/doctor, staff): reschedule or change status
async function update(req, res) {
  const appt = await load(req);
  const { role } = req.user;
  const allowed = role === 'patient' ? PATIENT_EDITABLE : role === 'doctor' ? DOCTOR_EDITABLE : STAFF_EDITABLE;
  const fields = pick(req.body, allowed);

  if (['completed', 'cancelled'].includes(appt.status) && role === 'patient') {
    throw httpError(409, `This appointment is already ${appt.status}`);
  }

  const date = String(fields.appointment_date ?? appt.appointment_date);
  const time = String(fields.appointment_time ?? appt.appointment_time).slice(0, 5);
  if (date !== appt.appointment_date || time !== String(appt.appointment_time).slice(0, 5)) {
    await assertSlotFree(appt.doctor_id, date, time);
    if (role === 'patient') fields.status = 'requested'; // staff re-confirms a patient's reschedule
  }
  res.json(await Appointment.update(appt.appointment_id, fields));
}

// DELETE /appointments/{id} (its patient, staff): soft cancel, frees the slot
async function cancel(req, res) {
  const appt = await load(req);
  if (req.user.role === 'doctor') throw httpError(403, 'Doctors change the status with PATCH instead');
  const cancelled = await Appointment.cancel(appt.appointment_id);
  if (!cancelled) throw httpError(409, `Cannot cancel an appointment that is ${appt.status}`);
  res.json(cancelled);
}

module.exports = { list, create, get, update, cancel };
