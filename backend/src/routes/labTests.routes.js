const router = require('express').Router();
router.param('id', require('../middleware/validateId'));
const h = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const c = require('../controllers/labTests.controller');

router.get('/:id', requireAuth, h(c.get));                                      // own patient, doctor, staff
router.patch('/:id', requireAuth, requireRole('doctor', 'staff', 'admin'), h(c.recordResult));

module.exports = router;
