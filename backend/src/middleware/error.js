const { DB_ERRORS, ModelError } = require('../models');

function notFound(req, res) {
  res.status(404).json({ error: 'Route not found' });
}

// Turns thrown errors into JSON responses with the right status code
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ModelError || err.status) {
    return res.status(err.status || 400).json({ error: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  switch (err.code) {
    case DB_ERRORS.UNIQUE:
      return res.status(409).json({ error: uniqueMessage(err) });
    case DB_ERRORS.IN_USE:
      return res.status(409).json({ error: 'This record is still in use and cannot be removed' });
    case DB_ERRORS.FOREIGN_KEY:
      return res.status(400).json({ error: 'A referenced patient, doctor, clinic or record does not exist' });
    case DB_ERRORS.NOT_NULL:
    case DB_ERRORS.NO_DEFAULT:
      return res.status(400).json({ error: `Missing required field: ${columnName(err)}` });
    case DB_ERRORS.CHECK:
      return res.status(400).json({ error: 'A value is outside the allowed options' });
    case DB_ERRORS.TOO_LONG:
      return res.status(400).json({ error: `Too long: ${columnName(err)}` });
    case DB_ERRORS.INVALID_VALUE:
    case DB_ERRORS.INVALID_DATETIME:
    case DB_ERRORS.OUT_OF_RANGE:
      return res.status(400).json({ error: 'Invalid number, date or time in the request' });
    default:
      console.error(err);
      return res.status(500).json({ error: 'Something went wrong on the server' });
  }
}

// MySQL names the column in the message: "Column 'first_name' cannot be null"
function columnName(err) {
  const match = /'([a-z_]+)'/.exec(err.sqlMessage || '');
  return match ? match[1] : 'unknown';
}

// MySQL names the unique key in the message: "Duplicate entry '...' for key 'users.uq_users_email'"
function uniqueMessage(err) {
  const key = (/for key '([^']+)'/.exec(err.sqlMessage || '') || [])[1] || '';
  if (key.includes('email')) return 'This email is already registered';
  if (key.includes('medical_record_appointment')) return 'This appointment already has a medical record';
  if (key.includes('appointment_doctor_slot')) return 'This time slot is already booked';
  if (key.includes('license')) return 'This licence number is already registered';
  if (key.includes('_user')) return 'This account already has a profile';
  return 'This record already exists';
}

module.exports = { notFound, errorHandler };
