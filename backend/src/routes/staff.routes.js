const router = require('express').Router();
router.param('id', require('../middleware/validateId'));
const h = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const c = require('../controllers/staff.controller');

router.post('/', requireAuth, requireRole('admin'), h(c.create));
router.patch('/:id', requireAuth, requireRole('admin'), h(c.update));

module.exports = router;
