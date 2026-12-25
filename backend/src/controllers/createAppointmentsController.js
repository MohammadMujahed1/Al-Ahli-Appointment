// Connects the appointments controller with its services and repositories.
// The patient routes and the receptionist routes share this wiring.
const AppointmentsController = require('./appointments.controller');
const AppointmentService = require('../services/AppointmentService');
const AppointmentQueryService = require('../services/AppointmentQueryService');
const ConfirmAction = require('../services/requestActions/ConfirmAction');
const RejectAction = require('../services/requestActions/RejectAction');
const CancelAction = require('../services/requestActions/CancelAction');
const AppointmentRepository = require('../repositories/AppointmentRepository');
const ClinicRepository = require('../repositories/ClinicRepository');

module.exports = function createAppointmentsController() {
  const appointmentRepository = new AppointmentRepository();
  const clinicRepository = new ClinicRepository();

  return new AppointmentsController({
    appointmentService: new AppointmentService({ appointmentRepository, clinicRepository }),
    appointmentQueryService: new AppointmentQueryService({ appointmentRepository }),
    confirmAction: new ConfirmAction({ appointmentRepository }),
    rejectAction: new RejectAction({ appointmentRepository }),
    cancelAction: new CancelAction({ appointmentRepository }),
  });
};
