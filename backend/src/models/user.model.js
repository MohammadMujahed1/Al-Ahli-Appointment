const { DataTypes } = require('sequelize');

// Table users: patients and receptionists (BR-02, BR-03, NFR-03, NFR-06)
module.exports = (sequelize) =>
  sequelize.define(
    'User',
    {
      userId: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      fullName: { type: DataTypes.STRING(100), allowNull: false },
      phone: { type: DataTypes.STRING(10), allowNull: false, unique: true },
      email: DataTypes.STRING(100),
      dateOfBirth: DataTypes.DATEONLY,
      passwordHash: { type: DataTypes.STRING(255), allowNull: false },
      role: { type: DataTypes.ENUM('PATIENT', 'RECEPTIONIST'), defaultValue: 'PATIENT' },
      failedLogins: { type: DataTypes.TINYINT.UNSIGNED, defaultValue: 0 },
      lockedUntil: DataTypes.DATE,
    },
    { tableName: 'users', underscored: true, updatedAt: false },
  );
