const router = require('express').Router();
router.param('id', require('../middleware/validateId'));
const h = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const c = require('../controllers/clinics.controller');

router.get('/', h(c.list));                                       // Public
router.get('/:id', h(c.get));                                     // Public
router.get('/:id/staff', requireAuth, requireRole('staff', 'admin'), h(c.listStaff));

module.exports = router;
