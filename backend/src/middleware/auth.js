const { verifyAccess } = require('../utils/tokens');

function readUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const payload = verifyAccess(header.slice(7)); // throws if invalid or expired
  return {
    user_id: payload.sub,
    role: payload.role,
    patient_id: payload.patient_id,
    doctor_id: payload.doctor_id,
    staff_id: payload.staff_id,
  };
}

// Signed-in users only
function requireAuth(req, res, next) {
  try {
    req.user = readUser(req);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired access token' });
  }
  if (!req.user) return res.status(401).json({ error: 'Sign in required' });
  next();
}

// requireRole('staff', 'admin'): must come after requireAuth
const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ error: 'You do not have access to this resource' });

module.exports = { requireAuth, requireRole };
