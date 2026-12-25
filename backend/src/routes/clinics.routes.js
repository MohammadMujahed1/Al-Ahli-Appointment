// Public clinic endpoints: no login needed (BR-01)
const { Router } = require('express');
const ClinicsController = require('../controllers/clinics.controller');
const ClinicService = require('../services/ClinicService');
const ClinicRepository = require('../repositories/ClinicRepository');
const validators = require('../validators/clinics.validators');

const controller = new ClinicsController({
  clinicService: new ClinicService({ clinicRepository: new ClinicRepository() }),
});

const router = Router();

router.get('/', validators.list, controller.listActive);
router.get('/:clinicId', validators.byId, controller.getActive);

module.exports = router;
