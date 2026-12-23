'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      user_id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      full_name: { type: Sequelize.STRING(100), allowNull: false },
      phone: { type: Sequelize.STRING(10), allowNull: false },
      email: { type: Sequelize.STRING(100) },
      date_of_birth: { type: Sequelize.DATEONLY },
      password_hash: { type: Sequelize.STRING(255), allowNull: false },
      role: {
        type: Sequelize.ENUM('PATIENT', 'RECEPTIONIST'),
        allowNull: false,
        defaultValue: 'PATIENT',
      },
      failed_logins: { type: Sequelize.TINYINT.UNSIGNED, allowNull: false, defaultValue: 0 },
      locked_until: { type: Sequelize.DATE },
      created_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addConstraint('users', {
      type: 'unique',
      name: 'uq_users_phone', // BR-02
      fields: ['phone'],
    });
    await queryInterface.sequelize.query(
      "ALTER TABLE users ADD CONSTRAINT chk_users_phone CHECK (phone REGEXP '^05[0-9]{8}$')",
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('users');
  },
};
