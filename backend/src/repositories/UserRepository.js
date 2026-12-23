// DESIGN PATTERN: Repository (see also ClinicRepository and AppointmentRepository)
//
// Problem:  if services contained Sequelize queries, business rules could not be tested
//           without MySQL, and a query change would touch many files.
// Solution: only the repositories know Sequelize. Services call methods with clear names
//           and receive plain objects, so unit tests can pass an in-memory fake instead.
const { User } = require('../models');

class UserRepository {
  async findByPhone(phone) {
    const user = await User.findOne({ where: { phone } });
    return user && user.get({ plain: true });
  }

  async findById(userId) {
    const user = await User.findByPk(userId);
    return user && user.get({ plain: true });
  }

  async create({ fullName, phone, email, dateOfBirth, passwordHash }) {
    // The role is fixed here: public registration can never create staff (BR-03).
    const user = await User.create({
      fullName,
      phone,
      email,
      dateOfBirth,
      passwordHash,
      role: 'PATIENT',
    });
    return user.get({ plain: true });
  }

  async saveLoginAttempt(userId, { failedLogins, lockedUntil }) {
    await User.update({ failedLogins, lockedUntil }, { where: { userId } });
  }
}

module.exports = UserRepository;
