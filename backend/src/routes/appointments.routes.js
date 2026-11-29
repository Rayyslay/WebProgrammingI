const router = require('express').Router();
router.param('id', require('../middleware/validateId'));
const h = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const c = require('../controllers/appointments.controller');

router.get('/', requireAuth, h(c.list));                                       // Signed-in (filtered by role)
router.post('/', requireAuth, requireRole('patient', 'staff', 'admin'), h(c.create));
router.get('/:id', requireAuth, h(c.get));                                     // its patient/doctor, staff
router.patch('/:id', requireAuth, h(c.update));                                // its patient/doctor, staff
router.delete('/:id', requireAuth, h(c.cancel));                               // its patient, staff

module.exports = router;
