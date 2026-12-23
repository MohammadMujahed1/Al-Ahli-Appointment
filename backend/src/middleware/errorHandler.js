const HttpError = require('../utils/httpError');

// Sends every error in the same JSON shape:
// { "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }
// Express recognises an error handler by its four parameters, so _next must stay.
module.exports = function errorHandler(error, req, res, _next) {
  // Two equal rows sent at the same moment: the UNIQUE constraint stops the second one.
  const err =
    error.name === 'SequelizeUniqueConstraintError'
      ? new HttpError(409, 'ALREADY_EXISTS', 'This record already exists')
      : error;

  const status = err.status || err.statusCode || 500;
  const unexpected = status >= 500;

  let code = err.code || 'BAD_REQUEST';
  if (unexpected) code = 'INTERNAL_ERROR';
  if (err.type === 'entity.parse.failed') code = 'INVALID_JSON';

  // The real cause goes to the server log only, never to the client.
  if (unexpected) console.error(err);

  res.status(status).json({
    error: {
      code,
      message: unexpected ? 'Unexpected server error' : err.message,
      ...(err.details ? { details: err.details } : {}),
    },
  });
};
