const router = require('express').Router();
const h = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const c = require('../controllers/auth.controller');

router.post('/register', h(c.register));                  // Public
router.post('/login', h(c.login));                        // Public
router.post('/refresh', h(c.refresh));                    // Refresh token holder
router.post('/logout', requireAuth, h(c.logout));         // Signed-in

module.exports = router;
