// Reviewing requests: receptionist only (BR-08, NFR-05)
const { Router } = require('express');
const createAppointmentsController = require('../controllers/createAppointmentsController');
const authenticate = require('../middleware/authenticate');
const requireRole = require('../middleware/requireRole');
const validators = require('../validators/appointments.validators');

const controller = createAppointmentsController();

const router = Router();

router.use(authenticate, requireRole('RECEPTIONIST'));

router.get('/', validators.list, controller.listAll);
router.patch('/:requestNumber/confirm', validators.confirm, controller.confirm);
router.patch('/:requestNumber/reject', validators.reject, controller.reject);

module.exports = router;
