// Runs express-validator rules, then answers 400 with one message per wrong field.
// Bad input stops here, before any business rule or database query.
const { validationResult } = require('express-validator');
const HttpError = require('../utils/httpError');

module.exports = function validate(...rules) {
  return [
    ...rules,
    (req, res, next) => {
      const errors = validationResult(req).formatWith(({ path, msg }) => ({
        field: path,
        message: msg,
      }));
      if (errors.isEmpty()) return next();
      return next(
        new HttpError(
          400,
          'VALIDATION_ERROR',
          'Some fields are not valid',
          errors.array({ onlyFirstError: true }),
        ),
      );
    },
  ];
};
