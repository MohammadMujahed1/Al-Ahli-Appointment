// Creates and checks JSON Web Tokens (NFR-04). A token is header.payload.signature:
// anyone can read the payload, but only the server can create a valid signature.
const jwt = require('jsonwebtoken');
const config = require('../config/env');

class TokenService {
  constructor({ secret = config.jwt.secret, expiresIn = config.jwt.expiresIn } = {}) {
    this.secret = secret;
    this.expiresIn = expiresIn;
  }

  issue(user) {
    return jwt.sign({ role: user.role }, this.secret, {
      subject: String(user.userId),
      expiresIn: this.expiresIn,
    });
  }

  /** Returns { userId, role }, or throws if the token was changed or has expired. */
  verify(token) {
    const payload = jwt.verify(token, this.secret, { algorithms: ['HS256'] });
    return { userId: Number(payload.sub), role: payload.role };
  }
}

module.exports = TokenService;
