'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('clinic_working_hours', {
      hours_id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      clinic_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'clinics', key: 'clinic_id' },
        onDelete: 'CASCADE',
      },
      day_of_week: { type: Sequelize.TINYINT.UNSIGNED, allowNull: false },
      start_time: { type: Sequelize.TIME, allowNull: false },
      end_time: { type: Sequelize.TIME, allowNull: false },
    });
    // A clinic has at most one row per day.
    await queryInterface.addConstraint('clinic_working_hours', {
      type: 'unique',
      name: 'uq_hours_clinic_day',
      fields: ['clinic_id', 'day_of_week'],
    });
    await queryInterface.sequelize.query(
      'ALTER TABLE clinic_working_hours ADD CONSTRAINT chk_hours_day CHECK (day_of_week BETWEEN 0 AND 6)',
    );
    await queryInterface.sequelize.query(
      'ALTER TABLE clinic_working_hours ADD CONSTRAINT chk_hours_range CHECK (start_time < end_time)',
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('clinic_working_hours');
  },
};
