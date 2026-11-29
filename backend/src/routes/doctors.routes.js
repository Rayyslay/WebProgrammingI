const router = require('express').Router();
router.param('id', require('../middleware/validateId'));
const h = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const c = require('../controllers/doctors.controller');

router.get('/', h(c.list));                                       // Public
router.post('/', requireAuth, requireRole('admin'), h(c.create));
router.get('/:id', h(c.get));                                     // Public
router.get('/:id/availability', h(c.availability));               // Public
router.put('/:id/schedule', requireAuth, requireRole('doctor', 'admin'), h(c.setSchedule)); // own doctor, admin

module.exports = router;
