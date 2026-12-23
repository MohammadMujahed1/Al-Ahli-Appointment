// Creates the four models on the single connection and links them (see the ERD).
const Database = require('../config/database');

const sequelize = Database.getInstance();

const User = require('./user.model')(sequelize);
const Clinic = require('./clinic.model')(sequelize);
const ClinicWorkingHour = require('./clinicWorkingHour.model')(sequelize);
const AppointmentRequest = require('./appointmentRequest.model')(sequelize);

// clinics 1 : N clinic_working_hours
Clinic.hasMany(ClinicWorkingHour, { as: 'workingHours', foreignKey: 'clinicId' });
ClinicWorkingHour.belongsTo(Clinic, { foreignKey: 'clinicId' });

// clinics 1 : N appointment_requests
Clinic.hasMany(AppointmentRequest, { as: 'requests', foreignKey: 'clinicId' });
AppointmentRequest.belongsTo(Clinic, { as: 'clinic', foreignKey: 'clinicId' });

// users (patient) 1 : N appointment_requests
User.hasMany(AppointmentRequest, { as: 'requests', foreignKey: 'patientId' });
AppointmentRequest.belongsTo(User, { as: 'patient', foreignKey: 'patientId' });

module.exports = { sequelize, User, Clinic, ClinicWorkingHour, AppointmentRequest };
