// Reviewing requests: receptionist only (BR-08, NFR-05)
const { Router } = require('express');
const appointments = require('../controllers/appointments.controller');
const authenticate = require('../middleware/authenticate');
const requireRole = require('../middleware/requireRole');

const router = Router();

router.use(authenticate, requireRole('RECEPTIONIST'));

router.get('/', appointments.listAll);
router.patch('/:requestNumber/confirm', appointments.confirm);
router.patch('/:requestNumber/reject', appointments.reject);

module.exports = router;
