'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const userReference = { model: 'users', key: 'user_id' };

    await queryInterface.createTable('appointment_requests', {
      request_id: { type: Sequelize.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      request_number: { type: Sequelize.STRING(15) },
      patient_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: userReference,
      },
      clinic_id: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        references: { model: 'clinics', key: 'clinic_id' },
      },
      preferred_date: { type: Sequelize.DATEONLY, allowNull: false },
      notes: { type: Sequelize.STRING(300) },
      status: {
        type: Sequelize.ENUM('PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED'),
        allowNull: false,
        defaultValue: 'PENDING',
      },
      appointment_time: { type: Sequelize.TIME },
      staff_note: { type: Sequelize.STRING(300) },
      rejection_reason: { type: Sequelize.STRING(300) },
      reviewed_by: { type: Sequelize.INTEGER.UNSIGNED, references: userReference },
      reviewed_at: { type: Sequelize.DATE },
      cancelled_at: { type: Sequelize.DATE },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addConstraint('appointment_requests', {
      type: 'unique',
      name: 'uq_requests_number', // BR-04
      fields: ['request_number'],
    });

    // Indexes for the three searches the application makes most often.
    await queryInterface.addIndex('appointment_requests', ['patient_id', 'created_at'], {
      name: 'idx_requests_patient',
    });
    await queryInterface.addIndex('appointment_requests', ['status', 'created_at'], {
      name: 'idx_requests_status',
    });
    await queryInterface.addIndex('appointment_requests', ['clinic_id', 'preferred_date'], {
      name: 'idx_requests_clinic_date',
    });

    // BR-09, enforced a second time by the database itself.
    await queryInterface.sequelize.query(
      "ALTER TABLE appointment_requests ADD CONSTRAINT chk_requests_confirmed CHECK (status <> 'CONFIRMED' OR appointment_time IS NOT NULL)",
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE appointment_requests ADD CONSTRAINT chk_requests_rejected CHECK (status <> 'REJECTED' OR rejection_reason IS NOT NULL)",
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('appointment_requests');
  },
};
