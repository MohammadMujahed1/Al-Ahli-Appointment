const { body } = require('express-validator');
const validate = require('../middleware/validate');
const isStrongPassword = require('../utils/passwordPolicy');
const { todayInHebron, yearsBefore } = require('../utils/dates');

// The age at which a person can open an account. A parent books for a younger child.
const MIN_AGE = 16;

const phone = body('phone')
  .matches(/^05\d{8}$/)
  .withMessage('Mobile number must look like 05XXXXXXXX');

exports.register = validate(
  body('fullName')
    .isString()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Full name must have 3 to 100 characters'),
  phone,
  body('email')
    .optional({ values: 'falsy' })
    .isEmail()
    .isLength({ max: 100 })
    .withMessage('E-mail address is not valid'),
  body('dateOfBirth')
    .isDate({ format: 'YYYY-MM-DD', strictMode: true, delimiters: ['-'] })
    .withMessage('Date of birth is not valid')
    .custom((date) => date >= '1900-01-01' && date <= todayInHebron())
    .withMessage('Date of birth must be in the past')
    .custom((date) => date <= yearsBefore(todayInHebron(), MIN_AGE))
    .withMessage(`You must be at least ${MIN_AGE} years old to register`),
  body('password')
    .custom((password) => isStrongPassword(password))
    .withMessage('Password needs at least 8 characters with a letter and a digit'),
);

exports.login = validate(
  phone,
  body('password').isString().notEmpty().withMessage('Password is required'),
);
