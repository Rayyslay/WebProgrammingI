const { Record, Prescription, LabTest } = require('../models');
const { assertCanSee, assertRecordDoctor, required } = require('../utils/access');
const httpError = require('../utils/httpError');

async function load(id) {
  const record = await Record.findById(id);
  if (!record) throw httpError(404, 'Medical record not found');
  return record;
}

// GET /records/{id} (own patient, doctor, staff): includes diagnoses, prescriptions (+ items), lab tests
async function get(req, res) {
  const record = await load(req.params.id);
  assertCanSee(req.user, record, { patient: true, doctor: true, staff: true });
  res.json(record);
}

// PATCH /records/{id} (doctor who wrote it): visit_date, treatment_plan, notes
async function update(req, res) {
  const record = await load(req.params.id);
  assertRecordDoctor(req.user, record);
  res.json(await Record.update(record.record_id, req.body));
}

// POST /records/{id}/diagnoses (doctor who wrote it): { icd_code?, description }
async function addDiagnosis(req, res) {
  const record = await load(req.params.id);
  assertRecordDoctor(req.user, record);
  required(req.body, ['description']);
  res.status(201).json(await Record.addDiagnosis(record.record_id, req.body));
}

// POST /records/{id}/prescriptions (doctor who wrote it): { refills_allowed?, notes?, items: [...] }
async function addPrescription(req, res) {
  const record = await load(req.params.id);
  assertRecordDoctor(req.user, record);
  const items = req.body.items || [];
  if (items.some((item) => !item || !item.medication_name)) {
    throw httpError(400, 'Every item needs a medication_name');
  }
  res.status(201).json(await Prescription.createWithItems(record.record_id, req.body));
}

// POST /records/{id}/lab-tests (doctor who wrote it): { test_name, notes? }
async function addLabTest(req, res) {
  const record = await load(req.params.id);
  assertRecordDoctor(req.user, record);
  required(req.body, ['test_name']);
  res.status(201).json(await LabTest.create(record.record_id, req.body));
}

module.exports = { get, update, addDiagnosis, addPrescription, addLabTest };
