const { PG_ERRORS, ModelError } = require('../models');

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
    case PG_ERRORS.UNIQUE:
      return res.status(409).json({ error: uniqueMessage(err) });
    case PG_ERRORS.FOREIGN_KEY:
      return res.status(400).json({ error: 'A referenced patient, doctor, clinic or record does not exist' });
    case PG_ERRORS.NOT_NULL:
      return res.status(400).json({ error: `Missing required field: ${err.column}` });
    case PG_ERRORS.CHECK:
      return res.status(400).json({ error: 'A value is outside the allowed options' });
    case PG_ERRORS.INVALID_INPUT:
    case PG_ERRORS.INVALID_DATETIME:
    case PG_ERRORS.DATETIME_OVERFLOW:
      return res.status(400).json({ error: 'Invalid number, date or time in the request' });
    default:
      console.error(err);
      return res.status(500).json({ error: 'Something went wrong on the server' });
  }
}

function uniqueMessage(err) {
  const c = err.constraint || '';
  if (c.includes('email')) return 'This email is already registered';
  if (c.includes('medical_record_appointment')) return 'This appointment already has a medical record';
  if (c.includes('appointment')) return 'This time slot is already booked';
  if (c.includes('license')) return 'This licence number is already registered';
  return 'This record already exists';
}

module.exports = { notFound, errorHandler };
