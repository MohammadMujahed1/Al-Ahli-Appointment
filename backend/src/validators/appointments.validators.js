const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');

const DATE = { format: 'YYYY-MM-DD', strictMode: true, delimiters: ['-'] };

const requestNumber = param('requestNumber')
  .matches(/^AH-\d{4}-\d{5,7}$/)
  .withMessage('Request number must look like AH-2026-00042');

const optionalText = (field) =>
  body(field)
    .optional({ values: 'null' })
    .isString()
    .trim()
    .isLength({ max: 300 })
    .withMessage(`${field} can have up to 300 characters`);

exports.byNumber = validate(requestNumber);

exports.submit = validate(
  body('clinicId').isInt({ min: 1 }).withMessage('Choose a clinic').toInt(),
  body('preferredDate').isDate(DATE).withMessage('Date must look like 2026-12-31'),
  optionalText('notes'),
);

exports.list = validate(
  query('status')
    .optional({ values: 'falsy' })
    .isIn(['PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED'])
    .withMessage('Unknown status'),
  query('clinicId')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('Unknown clinic')
    .toInt(),
  query('date').optional({ values: 'falsy' }).isDate(DATE).withMessage('Date is not valid'),
  query('q')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Too long'),
  query('page').optional().isInt({ min: 1, max: 100_000 }).withMessage('Page is not valid').toInt(),
);

exports.confirm = validate(
  requestNumber,
  body('appointmentTime')
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('Time must look like 09:30'),
  optionalText('staffNote'),
);

exports.reject = validate(
  requestNumber,
  body('reason')
    .isString()
    .trim()
    .isLength({ min: 1, max: 300 })
    .withMessage('A rejection reason is required (up to 300 characters)'),
);
