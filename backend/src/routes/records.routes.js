const router = require('express').Router();
router.param('id', require('../middleware/validateId'));
const h = require('../utils/asyncHandler');
const { requireAuth, requireRole } = require('../middleware/auth');
const c = require('../controllers/records.controller');

router.get('/:id', requireAuth, h(c.get));                                      // own patient, doctor, staff
router.patch('/:id', requireAuth, requireRole('doctor'), h(c.update));
router.post('/:id/diagnoses', requireAuth, requireRole('doctor'), h(c.addDiagnosis));
router.post('/:id/prescriptions', requireAuth, requireRole('doctor'), h(c.addPrescription));
router.post('/:id/lab-tests', requireAuth, requireRole('doctor'), h(c.addLabTest));

module.exports = router;
