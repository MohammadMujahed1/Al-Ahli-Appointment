// Limits the requests per minute from one IP address, then answers 429 Too Many Requests.
const { rateLimit } = require('express-rate-limit');
const HttpError = require('../utils/httpError');
const { rateLimitPerMinute } = require('../config/env');

module.exports = function rateLimiter({ limit = rateLimitPerMinute, windowMs = 60_000 } = {}) {
  return rateLimit({
    limit,
    windowMs,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(new HttpError(429, 'TOO_MANY_REQUESTS', 'Too many requests, try again in a minute')),
  });
};
