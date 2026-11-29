const { LabTest } = require('../models');
const { assertCanSee, required } = require('../utils/access');
const httpError = require('../utils/httpError');

async function load(req) {
  const test = await LabTest.findById(req.params.id);
  if (!test) throw httpError(404, 'Lab test not found');
  assertCanSee(req.user, test, { patient: true, doctor: true, staff: true });
  return test;
}

// GET /lab-tests/{id} (own patient, doctor, staff)
async function get(req, res) {
  res.json(await load(req));
}

// PATCH /lab-tests/{id} (doctor, staff): { result, test_date?, notes? } marks it completed
async function recordResult(req, res) {
  const test = await load(req);
  required(req.body, ['result']);
  res.json(await LabTest.recordResult(test.lab_test_id, req.body));
}

module.exports = { get, recordResult };
