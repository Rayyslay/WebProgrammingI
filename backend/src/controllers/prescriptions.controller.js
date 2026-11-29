const { Prescription } = require('../models');
const { assertCanSee, assertRecordDoctor } = require('../utils/access');
const httpError = require('../utils/httpError');

async function load(req) {
  const prescription = await Prescription.findById(req.params.id);
  if (!prescription) throw httpError(404, 'Prescription not found');
  assertCanSee(req.user, prescription, { patient: true, doctor: true });
  return prescription;
}

// GET /prescriptions/{id} (own patient, doctor): includes items
async function get(req, res) {
  res.json(await load(req));
}

// GET /prescriptions/{id}/items (own patient, doctor)
async function listItems(req, res) {
  const prescription = await load(req);
  res.json(await Prescription.listItems(prescription.prescription_id));
}

// POST /prescriptions/{id}/refill-request (own patient)
async function requestRefill(req, res) {
  const prescription = await load(req);
  const updated = await Prescription.requestRefill(prescription.prescription_id);
  if (!updated) {
    throw httpError(409, prescription.refills_allowed > 0
      ? 'A refill request is already pending'
      : 'No refills left on this prescription');
  }
  res.json(updated);
}

// PATCH /prescriptions/{id} (prescribing doctor): { approve: true|false, notes? }
async function reviewRefill(req, res) {
  const prescription = await load(req);
  assertRecordDoctor(req.user, prescription);
  if (typeof req.body.approve !== 'boolean') throw httpError(400, 'Send { "approve": true } or { "approve": false }');
  const updated = await Prescription.reviewRefill(prescription.prescription_id, req.body.approve, req.body.notes);
  if (!updated) throw httpError(409, 'There is no pending refill request on this prescription');
  res.json(updated);
}

module.exports = { get, listItems, requestRefill, reviewRefill };
