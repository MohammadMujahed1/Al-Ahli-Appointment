// Checks the header "Authorization: Bearer <token>" and sets req.user = { userId, role } (NFR-04).
const HttpError = require('../utils/httpError');
const TokenService = require('../services/TokenService');

const tokenService = new TokenService();

module.exports = function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'UNAUTHENTICATED', 'Login required'));
  }
  try {
    req.user = tokenService.verify(token);
    return next();
  } catch {
    return next(new HttpError(401, 'UNAUTHENTICATED', 'The session is not valid or has expired'));
  }
};
