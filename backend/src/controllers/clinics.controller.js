const { Clinic } = require('../models');
const httpError = require('../utils/httpError');

async function load(id) {
  const clinic = await Clinic.findById(id);
  if (!clinic) throw httpError(404, 'Clinic not found');
  return clinic;
}

// GET /clinics (public)
async function list(req, res) {
  res.json(await Clinic.list());
}

// GET /clinics/{id} (public)
async function get(req, res) {
  res.json(await load(req.params.id));
}

// GET /clinics/{id}/staff (staff, admin)
async function listStaff(req, res) {
  const clinic = await load(req.params.id);
  res.json(await Clinic.listStaff(clinic.clinic_id));
}

module.exports = { list, get, listStaff };
