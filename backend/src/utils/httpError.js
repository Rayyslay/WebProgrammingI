// Throw from a controller: throw httpError(404, 'Patient not found')
module.exports = function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
};
