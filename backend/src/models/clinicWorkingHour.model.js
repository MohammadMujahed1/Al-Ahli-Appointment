const { DataTypes } = require('sequelize');

// Table clinic_working_hours: one row per working day (0 = Sunday ... 6 = Saturday)
module.exports = (sequelize) =>
  sequelize.define(
    'ClinicWorkingHour',
    {
      hoursId: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      clinicId: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      dayOfWeek: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
      startTime: { type: DataTypes.TIME, allowNull: false },
      endTime: { type: DataTypes.TIME, allowNull: false },
    },
    { tableName: 'clinic_working_hours', underscored: true, timestamps: false },
  );
