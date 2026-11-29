const bcrypt = require('bcryptjs');
const { User, Patient, Doctor, Staff, Token } = require('../models');
const { checkPassword, ROUNDS } = require('./auth.controller');
const httpError = require('../utils/httpError');

// GET /users/me: account + patient / doctor / staff profile
async function getMe(req, res) {
  const profile = await User.getProfile(req.user.user_id);
  if (!profile) throw httpError(404, 'Account not found');
  res.json(profile);
}

// PATCH /users/me: email / password (needs current_password), plus the caller's own profile fields
async function updateMe(req, res) {
  const { email, password, current_password: currentPassword, ...fields } = req.body;
  const { user_id: userId, role } = req.user;

  if (email !== undefined || password !== undefined) {
    const account = await User.findById(userId);
    const withHash = await User.findByEmailWithPassword(account.email);
    const ok = currentPassword && (await bcrypt.compare(String(currentPassword), withHash.password_hash));
    if (!ok) throw httpError(400, 'current_password is required and must be correct to change email or password');
    let passwordHash;
    if (password !== undefined) {
      checkPassword(password);
      passwordHash = await bcrypt.hash(password, ROUNDS);
    }
    await User.update(userId, { email, passwordHash });
    if (passwordHash) await Token.revokeAllForUser(userId); // sign out every device
  }

  if (role === 'patient' && req.user.patient_id) {
    await Patient.update(req.user.patient_id, { ...fields, email });
  } else if (role === 'doctor' && req.user.doctor_id) {
    await Doctor.update(req.user.doctor_id, fields);
  } else if (role === 'staff' && req.user.staff_id) {
    await Staff.update(req.user.staff_id, { phone: fields.phone });
  }
  res.json(await User.getProfile(userId));
}

module.exports = { getMe, updateMe };
