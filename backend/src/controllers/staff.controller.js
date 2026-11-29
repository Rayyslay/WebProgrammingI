const bcrypt = require('bcryptjs');
const { Staff } = require('../models');
const { required } = require('../utils/access');
const { checkPassword, ROUNDS } = require('./auth.controller');
const httpError = require('../utils/httpError');

// POST /staff (admin): login account + staff profile
async function create(req, res) {
  const { email, password, ...profile } = req.body;
  required(req.body, ['email', 'password', 'clinic_id', 'first_name', 'last_name']);
  checkPassword(password);
  const passwordHash = await bcrypt.hash(password, ROUNDS);
  const { user, staff } = await Staff.createWithAccount({ email, passwordHash, ...profile });
  res.status(201).json({ ...staff, email: user.email });
}

// PATCH /staff/{id} (admin)
async function update(req, res) {
  const staff = await Staff.update(req.params.id, req.body);
  if (!staff) throw httpError(404, 'Staff member not found');
  res.json(staff);
}

module.exports = { create, update };
