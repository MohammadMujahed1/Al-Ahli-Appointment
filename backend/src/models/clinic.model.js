const { DataTypes } = require('sequelize');

// Table clinics: a clinic with requests is deactivated, never deleted (BR-11)
module.exports = (sequelize) =>
  sequelize.define(
    'Clinic',
    {
      clinicId: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      description: DataTypes.STRING(500),
      location: { type: DataTypes.STRING(150), allowNull: false },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { tableName: 'clinics', underscored: true },
  );
