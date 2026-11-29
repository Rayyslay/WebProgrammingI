const router = require('express').Router();
router.param('id', require('../middleware/validateId'));
const h = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const c = require('../controllers/patients.controller');

router.get('/', requireAuth, requireRole('staff', 'doctor', 'admin'), h(c.list));
router.post('/', requireAuth, requireRole('staff', 'admin'), h(c.create));
router.get('/:id', requireAuth, h(c.get));                       // own patient, doctor, staff
router.patch('/:id', requireAuth, h(c.update));                  // own patient, staff
router.get('/:id/records', requireAuth, h(c.listRecords));       // own patient, doctor, staff
router.post('/:id/records', requireAuth, requireRole('doctor'), h(c.createRecord));

module.exports = router;
