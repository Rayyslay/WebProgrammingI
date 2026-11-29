const { Patient, Record } = require('../models');
const { assertCanSee, required } = require('../utils/access');
const httpError = require('../utils/httpError');

async function load(id) {
  const patient = await Patient.findById(id);
  if (!patient) throw httpError(404, 'Patient not found');
  return patient;
}

// GET /patients?search=&limit=&offset= (staff, doctor, admin)
async function list(req, res) {
  res.json(await Patient.list(req.query));
}

// POST /patients (staff, admin): walk-in patient without an account
async function create(req, res) {
  required(req.body, ['first_name', 'last_name']);
  res.status(201).json(await Patient.create(req.body));
}

// GET /patients/{id} (own patient, doctor, staff)
async function get(req, res) {
  const patient = await load(req.params.id);
  assertCanSee(req.user, patient, { patient: true, doctor: true, staff: true });
  res.json(patient);
}

// PATCH /patients/{id} (own patient, staff)
async function update(req, res) {
  const patient = await load(req.params.id);
  assertCanSee(req.user, patient, { patient: true, staff: true });
  res.json(await Patient.update(patient.patient_id, req.body));
}

// GET /patients/{id}/records (own patient, doctor, staff)
async function listRecords(req, res) {
  const patient = await load(req.params.id);
  assertCanSee(req.user, patient, { patient: true, doctor: true, staff: true });
  res.json(await Record.listByPatient(patient.patient_id));
}

// POST /patients/{id}/records (doctor): written by the signed-in doctor.
// If appointment_id is given, that appointment is marked completed.
async function createRecord(req, res) {
  const patient = await load(req.params.id);
  const { appointment_id, visit_date, treatment_plan, notes } = req.body;
  const record = await Record.create({
    patient_id: patient.patient_id,
    doctor_id: req.user.doctor_id,
    appointment_id,
    visit_date,
    treatment_plan,
    notes,
  });
  res.status(201).json(record);
}

module.exports = { list, create, get, update, listRecords, createRecord };
