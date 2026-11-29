const httpError = require('./httpError');

// "Own patient, Doctor, Staff" style checks.
// rules: { patient: true, doctor: true, staff: true } — admin is always allowed.
// For patients, the row's patient_id must be their own.
function assertCanSee(user, row, rules) {
  if (user.role === 'admin') return;
  if (user.role === 'patient' && rules.patient && Number(row.patient_id) === user.patient_id) return;
  if (user.role === 'doctor' && rules.doctor) return;
  if (user.role === 'staff' && rules.staff) return;
  throw httpError(403, 'You do not have access to this resource');
}

// Doctor-only writes on a record: only the doctor who wrote it may change it
function assertRecordDoctor(user, row) {
  if (user.role !== 'doctor' || Number(row.doctor_id) !== user.doctor_id) {
    throw httpError(403, 'Only the doctor who wrote this record can change it');
  }
}

function required(body, fields) {
  const missing = fields.filter((f) => body[f] === undefined || body[f] === null || body[f] === '');
  if (missing.length) throw httpError(400, `Missing required field(s): ${missing.join(', ')}`);
}

module.exports = { assertCanSee, assertRecordDoctor, required };
