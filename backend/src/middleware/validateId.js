const httpError = require('../utils/httpError');

// True for a positive whole number that fits an INT id column (as a number or a string)
const isId = (value) => /^[1-9][0-9]{0,9}$/.test(String(value)) && Number(value) <= 2147483647;

// router.param('id', validateId): every /:id must be a positive whole number.
// MySQL would quietly turn 'abc' into 0 and answer "not found", so reject it here with 400.
function validateId(req, res, next, value) {
  if (!isId(value)) return next(httpError(400, 'The id in the URL must be a positive whole number'));
  next();
}

module.exports = validateId;
module.exports.isId = isId;
