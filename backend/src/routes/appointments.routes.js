// Patient endpoints. GET /:requestNumber is also open to the receptionist.
const { Router } = require('express');
const createAppointmentsController = require('../controllers/createAppointmentsController');
const authenticate = require('../middleware/authenticate');
const requireRole = require('../middleware/requireRole');
const validators = require('../validators/appointments.validators');

const controller = createAppointmentsController();
const patientOnly = requireRole('PATIENT');

const router = Router();

router.use(authenticate);

router.post('/', patientOnly, validators.submit, controller.submit);
router.get('/mine', patientOnly, controller.listMine);
router.get(
  '/:requestNumber',
  requireRole('PATIENT', 'RECEPTIONIST'),
  validators.byNumber,
  controller.track,
);
router.patch('/:requestNumber/cancel', patientOnly, validators.byNumber, controller.cancel);

module.exports = router;
