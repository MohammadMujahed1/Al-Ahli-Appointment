// Clinic management: receptionist only (BR-11, NFR-05)
const { Router } = require('express');
const clinics = require('../controllers/clinics.controller');
const authenticate = require('../middleware/authenticate');
const requireRole = require('../middleware/requireRole');

const router = Router();

router.use(authenticate, requireRole('RECEPTIONIST'));

router.get('/', clinics.listAll);
router.post('/', clinics.create);
router.put('/:clinicId', clinics.update);
router.patch('/:clinicId/status', clinics.setStatus);

module.exports = router;
