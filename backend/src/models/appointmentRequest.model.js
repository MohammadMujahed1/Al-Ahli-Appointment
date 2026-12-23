const { DataTypes } = require('sequelize');

// Table appointment_requests: one row per request, from PENDING to a final decision
module.exports = (sequelize) =>
  sequelize.define(
    'AppointmentRequest',
    {
      requestId: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      requestNumber: { type: DataTypes.STRING(15), unique: true },
      patientId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      clinicId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      preferredDate: { type: DataTypes.DATEONLY, allowNull: false },
      notes: DataTypes.STRING(300),
      status: {
        type: DataTypes.ENUM('PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED'),
        allowNull: false,
        defaultValue: 'PENDING', // BR-04
      },
      appointmentTime: DataTypes.TIME,
      staffNote: DataTypes.STRING(300),
      rejectionReason: DataTypes.STRING(300),
      reviewedBy: DataTypes.INTEGER.UNSIGNED,
      reviewedAt: DataTypes.DATE,
      cancelledAt: DataTypes.DATE,
    },
    { tableName: 'appointment_requests', underscored: true },
  );
