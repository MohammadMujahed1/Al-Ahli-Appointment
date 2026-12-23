// The request as the patient sees it. The receptionist also gets the patient's contact details.
module.exports = function toAppointmentDto(request, { withPatient = false } = {}) {
  const dto = {
    requestNumber: request.requestNumber,
    status: request.status,
    preferredDate: request.preferredDate,
    notes: request.notes ?? null,
    appointmentTime: request.appointmentTime ? request.appointmentTime.slice(0, 5) : null,
    staffNote: request.staffNote ?? null,
    rejectionReason: request.rejectionReason ?? null,
    createdAt: request.createdAt,
    clinic: {
      clinicId: request.clinic.clinicId,
      name: request.clinic.name,
      location: request.clinic.location,
    },
  };
  if (withPatient) {
    dto.patient = { fullName: request.patient.fullName, phone: request.patient.phone };
  }
  return dto;
};
