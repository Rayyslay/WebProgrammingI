const router = require('express').Router();
const h = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const c = require('../controllers/users.controller');

router.get('/me', requireAuth, h(c.getMe));               // Signed-in
router.patch('/me', requireAuth, h(c.updateMe));          // Signed-in

module.exports = router;
