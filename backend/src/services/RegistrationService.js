// US-01: a visitor creates a patient account and is logged in at once.
const bcrypt = require('bcryptjs');
const HttpError = require('../utils/httpError');
const toUserDto = require('../dtos/user.dto');

const BCRYPT_ROUNDS = 10; // NFR-03

class RegistrationService {
  constructor({ userRepository, tokenService }) {
    this.users = userRepository;
    this.tokens = tokenService;
  }

  async register({ fullName, phone, email, dateOfBirth, password }) {
    if (await this.users.findByPhone(phone)) {
      throw new HttpError(409, 'PHONE_TAKEN', 'This mobile number already has an account'); // BR-02
    }

    const user = await this.users.create({
      fullName,
      phone,
      email: email || null,
      dateOfBirth,
      passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
    });
    return { token: this.tokens.issue(user), user: toUserDto(user) };
  }
}

module.exports = RegistrationService;
