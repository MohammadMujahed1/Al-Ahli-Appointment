// Reading requests: US-07 (my requests), US-08 (track by number), US-10 (receptionist's list)
const HttpError = require('../utils/httpError');
const toAppointmentDto = require('../dtos/appointment.dto');

const PAGE_SIZE = 20; // NFR-02

class AppointmentQueryService {
  constructor({ appointmentRepository }) {
    this.appointments = appointmentRepository;
  }

  async listMine(patientId) {
    const requests = await this.appointments.findByPatient(patientId);
    return requests.map((request) => toAppointmentDto(request));
  }

  async track(requestNumber, user) {
    const request = await this.appointments.findByNumber(requestNumber);
    const isStaff = user.role === 'RECEPTIONIST';
    // Another patient's request looks exactly like a number that does not exist (NFR-05).
    if (!request || (!isStaff && request.patientId !== user.userId)) {
      throw new HttpError(404, 'NOT_FOUND', 'Request not found');
    }
    return toAppointmentDto(request, { withPatient: isStaff });
  }

  async listAll({ page = 1, ...filters }) {
    const result = await this.appointments.findPage({ ...filters, page, pageSize: PAGE_SIZE });
    return {
      page,
      pageSize: PAGE_SIZE,
      total: result.total,
      requests: result.requests.map((request) => toAppointmentDto(request, { withPatient: true })),
    };
  }
}

module.exports = AppointmentQueryService;
