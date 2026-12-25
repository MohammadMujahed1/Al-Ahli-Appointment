// US-02: login with mobile number and password. 5 wrong passwords lock the account (NFR-06).
const bcrypt = require('bcryptjs');
const HttpError = require('../utils/httpError');
const toUserDto = require('../dtos/user.dto');

const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 15;

// The same answer for an unknown number and a wrong password, so nobody can test
// which mobile numbers have an account.
const invalidCredentials = () =>
  new HttpError(401, 'INVALID_CREDENTIALS', 'Mobile number or password is incorrect');

class AuthService {
  constructor({ userRepository, tokenService, now = () => new Date() }) {
    this.users = userRepository;
    this.tokens = tokenService;
    this.now = now; // unit tests pass a fixed clock here
  }

  async login({ phone, password }) {
    const user = await this.users.findByPhone(phone);
    if (!user) throw invalidCredentials();

    this.#checkNotLocked(user);

    if (!(await bcrypt.compare(password, user.passwordHash))) {
      await this.#recordFailure(user);
      throw invalidCredentials();
    }

    if (user.failedLogins > 0 || user.lockedUntil) {
      await this.users.saveLoginAttempt(user.userId, { failedLogins: 0, lockedUntil: null });
    }
    return { token: this.tokens.issue(user), user: toUserDto(user) };
  }

  async getProfile(userId) {
    const user = await this.users.findById(userId);
    if (!user) throw new HttpError(401, 'UNAUTHENTICATED', 'This account no longer exists');
    return toUserDto(user);
  }

  #checkNotLocked(user) {
    if (user.lockedUntil && user.lockedUntil > this.now()) {
      const minutes = Math.ceil((user.lockedUntil - this.now()) / 60_000);
      throw new HttpError(429, 'ACCOUNT_LOCKED', `Too many attempts, try again in ${minutes} min`, {
        retryAfterMinutes: minutes,
      });
    }
  }

  async #recordFailure(user) {
    const failedLogins = user.failedLogins + 1;
    const locked = failedLogins >= MAX_FAILED_LOGINS;
    await this.users.saveLoginAttempt(user.userId, {
      failedLogins: locked ? 0 : failedLogins,
      lockedUntil: locked ? new Date(this.now().getTime() + LOCK_MINUTES * 60_000) : null,
    });
  }
}

module.exports = AuthService;
