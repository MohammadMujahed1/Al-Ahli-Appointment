// Clinic management: receptionist only (BR-11, NFR-05)
const { Router } = require('express');
const ClinicsController = require('../controllers/clinics.controller');
const ClinicService = require('../services/ClinicService');
const ClinicRepository = require('../repositories/ClinicRepository');
const authenticate = require('../middleware/authenticate');
const requireRole = require('../middleware/requireRole');
const validators = require('../validators/clinics.validators');

const controller = new ClinicsController({
  clinicService: new ClinicService({ clinicRepository: new ClinicRepository() }),
});

const router = Router();

router.use(authenticate, requireRole('RECEPTIONIST'));

router.get('/', controller.listAll);
router.post('/', validators.create, controller.create);
router.put('/:clinicId', validators.update, controller.update);
router.patch('/:clinicId/status', validators.setStatus, controller.setStatus);
router.delete('/:clinicId', validators.byId, controller.remove);

module.exports = router;
