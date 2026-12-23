'use strict';

// Two demo accounts. The receptionist can only be created here, never on the website (BR-03).
const bcrypt = require('bcryptjs');

const RECEPTIONIST_PHONE = '0590000001';
const PATIENT_PHONE = '0599000001';

/** Reads a password from the environment. The defaults are public, so production refuses them. */
function seedPassword(variable, developmentDefault) {
  if (process.env[variable]) return process.env[variable];
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`Set ${variable} before seeding a production database`);
  }
  return developmentDefault;
}

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert('users', [
      {
        full_name: 'موظف الاستقبال',
        phone: RECEPTIONIST_PHONE,
        date_of_birth: null,
        password_hash: await bcrypt.hash(
          seedPassword('SEED_RECEPTIONIST_PASSWORD', 'Reception@2026'),
          10,
        ),
        role: 'RECEPTIONIST',
        created_at: now,
      },
      {
        full_name: 'مريض تجريبي',
        phone: PATIENT_PHONE,
        date_of_birth: '1995-05-20',
        password_hash: await bcrypt.hash(seedPassword('SEED_PATIENT_PASSWORD', 'Patient@2026'), 10),
        role: 'PATIENT',
        created_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { phone: [RECEPTIONIST_PHONE, PATIENT_PHONE] });
  },
};
