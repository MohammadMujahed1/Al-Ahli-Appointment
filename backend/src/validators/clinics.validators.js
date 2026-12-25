const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const findWorkingHoursError = require('../utils/workingHours');

const clinicId = param('clinicId').isInt({ min: 1 }).withMessage('Clinic id is not valid').toInt();

const clinicBody = [
  body('name')
    .isString()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Name must have 3 to 100 characters'),
  body('description')
    .optional({ values: 'null' })
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description can have up to 500 characters'),
  body('location')
    .isString()
    .trim()
    .isLength({ min: 3, max: 150 })
    .withMessage('Location must have 3 to 150 characters'),
  body('workingHours').custom((workingHours) => {
    const error = findWorkingHoursError(workingHours);
    if (error) throw new Error(error);
    return true;
  }),
];

exports.list = validate(
  query('search').optional().isString().trim().isLength({ max: 100 }).withMessage('Too long'),
  query('day')
    .optional({ values: 'falsy' })
    .isInt({ min: 0, max: 6 })
    .withMessage('Day must be 0 (Sunday) to 6 (Saturday)')
    .toInt(),
);
exports.byId = validate(clinicId);
exports.create = validate(...clinicBody);
exports.update = validate(clinicId, ...clinicBody);
exports.setStatus = validate(
  clinicId,
  body('isActive').isBoolean({ strict: true }).withMessage('isActive must be true or false'),
);
