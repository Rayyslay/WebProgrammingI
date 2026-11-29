// MySQL error codes worth turning into HTTP responses (err.code, as named by mysql2)
const DB_ERRORS = {
  UNIQUE: 'ER_DUP_ENTRY',                              // duplicate email, double-booked slot, ... -> 409
  FOREIGN_KEY: 'ER_NO_REFERENCED_ROW_2',               // referenced row does not exist -> 400
  IN_USE: 'ER_ROW_IS_REFERENCED_2',                    // row still referenced elsewhere -> 409
  NOT_NULL: 'ER_BAD_NULL_ERROR',                       // required column missing -> 400
  NO_DEFAULT: 'ER_NO_DEFAULT_FOR_FIELD',               // required column left out -> 400
  CHECK: 'ER_CHECK_CONSTRAINT_VIOLATED',               // value outside allowed set (role, status, ...) -> 400
  INVALID_VALUE: 'ER_TRUNCATED_WRONG_VALUE_FOR_FIELD', // e.g. 'abc' where an integer is expected -> 400
  INVALID_DATETIME: 'ER_TRUNCATED_WRONG_VALUE',        // e.g. '2026-02-31' -> 400
  OUT_OF_RANGE: 'ER_WARN_DATA_OUT_OF_RANGE',           // number too large for the column -> 400
  TOO_LONG: 'ER_DATA_TOO_LONG',                        // text longer than the column allows -> 400
};

// Error for rule violations detected in the models; controllers send err.status
class ModelError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

// Builds "col_a = ?, col_b = ?" from the allowed keys present in fields.
// Keys not in `allowed` are ignored, so request bodies can be passed straight in.
// Column names come only from `allowed`, never from the request.
function buildSet(fields, allowed) {
  const cols = allowed.filter((col) => fields[col] !== undefined);
  return {
    clause: cols.map((col) => `${col} = ?`).join(', '),
    values: cols.map((col) => fields[col]),
  };
}

// Normalizes ?limit=&offset= into safe numbers (limit 1-100, default 20)
function paging({ limit, offset } = {}) {
  const l = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
  const o = Math.max(parseInt(offset, 10) || 0, 0);
  return [l, o];
}

const normalizeEmail = (email) => (email == null ? email : String(email).trim().toLowerCase());

module.exports = { DB_ERRORS, ModelError, buildSet, paging, normalizeEmail };
