const router = require('express').Router();
router.param('id', require('../middleware/validateId'));
const h = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const c = require('../controllers/prescriptions.controller');

router.get('/:id', requireAuth, h(c.get));                                      // own patient, doctor
router.get('/:id/items', requireAuth, h(c.listItems));                          // own patient, doctor
router.post('/:id/refill-request', requireAuth, requireRole('patient'), h(c.requestRefill));
router.patch('/:id', requireAuth, requireRole('doctor'), h(c.reviewRefill));

module.exports = router;
